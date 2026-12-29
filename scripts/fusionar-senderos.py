"""
Combina varias grabaciones de cada sendero en un solo trazo, para acercarse al recorrido real.

Uso:
    python3 scripts/fusionar-senderos.py lugares-1.geojson lugares-2.geojson ... [--salida src/contenido/senderos.json]

Lee las líneas con tipo "sendero" de los archivos exportados desde la app (de uno o de varios
teléfonos) y las agrupa por `grupo` (el nombre normalizado del sendero). Para cada sendero:

1. Toma como referencia la grabación con mejor precisión y voltea las que se caminaron al revés.
2. Recorre la referencia cada 3 m y busca, en cada grabación, el punto que le corresponde
   (avanzando siempre hacia adelante, para no confundir idas y vueltas). Si una grabación se
   desvía más de 20 m ahí, se ignora en ese tramo.
3. Promedia esos puntos ponderando cada uno por 1/σ², donde σ es la precisión que reportó el GPS
   en ese punto (mínimo 3 m): las lecturas buenas pesan más, de cualquier teléfono.
4. Suaviza un poco el resultado y repite con él como nueva referencia (3 vueltas).
5. Simplifica la línea (tolerancia 0.8 m) y la guarda.

El resultado reemplaza, en el archivo de salida, los senderos del mismo grupo y deja los demás.
"""
import argparse
import json
import math
import re
import unicodedata
from collections import Counter, defaultdict

import numpy as np

PASO = 3.0          # metros entre puntos de la referencia
DESVIO = 20.0       # más lejos que esto, la grabación no cuenta en ese tramo
SIGMA_MIN = 3.0     # ningún punto pesa más que uno de ±3 m
SIGMA_SIN_DATO = 10.0
VUELTAS = 3
TOLERANCIA = 0.8    # simplificación final, en metros


def normalizar(nombre):
    s = unicodedata.normalize('NFD', nombre)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'sendero'


def leer(archivos):
    grupos = defaultdict(list)
    for ruta in archivos:
        with open(ruta, encoding='utf-8') as f:
            datos = json.load(f)
        for ft in datos.get('features', []):
            g = ft.get('geometry') or {}
            p = ft.get('properties') or {}
            if g.get('type') != 'LineString' or p.get('tipo') != 'sendero':
                continue
            coords = [c for c in g.get('coordinates', []) if len(c) >= 2]
            if len(coords) < 2:
                continue
            prec = p.get('precisiones') or []
            if len(prec) != len(coords):
                prec = [SIGMA_SIN_DATO] * len(coords)
            grupo = p.get('grupo') or normalizar(p.get('nombre', 'sendero'))
            grupos[grupo].append({
                'nombre': p.get('nombre', 'Sendero'), 'dispositivo': p.get('dispositivo', ''),
                'coords': np.array(coords, float)[:, :2],
                'sigma': np.maximum(np.array([x if x and x > 0 else SIGMA_SIN_DATO for x in prec], float), SIGMA_MIN),
            })
    return grupos


class Plano:
    """Metros en un plano local alrededor de un punto (suficiente para unos pocos kilómetros)."""

    def __init__(self, lon0, lat0):
        self.lon0, self.lat0 = lon0, lat0
        self.kx = 111320.0 * math.cos(math.radians(lat0))
        self.ky = 110574.0

    def a_m(self, c):
        return np.column_stack(((c[:, 0] - self.lon0) * self.kx, (c[:, 1] - self.lat0) * self.ky))

    def a_grados(self, m):
        return np.column_stack((m[:, 0] / self.kx + self.lon0, m[:, 1] / self.ky + self.lat0))


def acumulado(p):
    return np.concatenate(([0.0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))))


def remuestrear(p, paso=PASO):
    s = acumulado(p)
    if s[-1] < paso:
        return p.copy()
    t = np.linspace(0, s[-1], max(2, int(round(s[-1] / paso)) + 1))
    return np.column_stack((np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])))


def suavizar(p, n=3):
    if len(p) < 2 * n + 2:
        return p
    pesos = np.exp(-0.5 * (np.arange(-n, n + 1) / (n / 1.5)) ** 2)
    pesos /= pesos.sum()
    r = p.copy()
    for j in range(n, len(p) - n):
        r[j] = (p[j - n:j + n + 1] * pesos[:, None]).sum(axis=0)
    return r  # los extremos se dejan tal cual


def emparejar(ref, pasada, sigma):
    """Para cada punto de la referencia, el punto correspondiente de la grabación (o None)."""
    s = acumulado(pasada)
    seg_a, seg_b = pasada[:-1], pasada[1:]
    v = seg_b - seg_a
    largo2 = np.maximum((v ** 2).sum(axis=1), 1e-9)
    avance = 0.0
    salida = []
    for q in ref:
        # Ventana hacia adelante: no saltar a otra parte del sendero que pase cerca.
        ventana = (s[1:] >= avance - 10) & (s[:-1] <= avance + 45)
        idx = np.nonzero(ventana)[0]
        if not len(idx):
            idx = np.arange(len(v))
        t = np.clip(((q - seg_a[idx]) * v[idx]).sum(axis=1) / largo2[idx], 0, 1)
        pr = seg_a[idx] + t[:, None] * v[idx]
        d = np.hypot(*(pr - q).T)
        k = int(np.argmin(d))
        if d[k] > DESVIO:
            salida.append(None)
            continue
        i = idx[k]
        avance = s[i] + t[k] * math.sqrt(largo2[i])
        sig = sigma[i] * (1 - t[k]) + sigma[i + 1] * t[k]
        salida.append((pr[k], sig))
    return salida


def orientar(pasadas, ref):
    for p in pasadas:
        directo = np.hypot(*(p['m'][0] - ref[0])) + np.hypot(*(p['m'][-1] - ref[-1]))
        reves = np.hypot(*(p['m'][0] - ref[-1])) + np.hypot(*(p['m'][-1] - ref[0]))
        if reves < directo:
            p['m'] = p['m'][::-1].copy()
            p['sigma'] = p['sigma'][::-1].copy()


def rdp(p, tol):
    if len(p) < 3:
        return p
    a, b = p[0], p[-1]
    ab = b - a
    n = np.hypot(*ab) or 1e-9
    d = np.abs(ab[0] * (p[:, 1] - a[1]) - ab[1] * (p[:, 0] - a[0])) / n
    i = int(np.argmax(d))
    if d[i] <= tol:
        return np.array([a, b])
    return np.vstack((rdp(p[:i + 1], tol)[:-1], rdp(p[i:], tol)))


def fusionar(pasadas):
    todas = np.vstack([p['coords'] for p in pasadas])
    plano = Plano(*todas.mean(axis=0))
    for p in pasadas:
        p['m'] = plano.a_m(p['coords'])
    mejor = min(pasadas, key=lambda p: float(np.median(p['sigma'])))
    ref = remuestrear(mejor['m'])
    orientar(pasadas, ref)
    for _ in range(VUELTAS):
        pares = [emparejar(ref, p['m'], p['sigma']) for p in pasadas]
        nueva = ref.copy()
        for j in range(len(ref)):
            pts = [x for par in pares if (x := par[j]) is not None]
            if pts:
                w = np.array([1 / s ** 2 for _, s in pts])
                nueva[j] = (np.array([q for q, _ in pts]) * w[:, None]).sum(axis=0) / w.sum()
        ref = remuestrear(suavizar(nueva))
    final = rdp(ref, TOLERANCIA)
    return plano.a_grados(final), float(acumulado(final)[-1])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('archivos', nargs='+')
    ap.add_argument('--salida', default='src/contenido/senderos.json')
    a = ap.parse_args()
    grupos = leer(a.archivos)
    try:
        with open(a.salida, encoding='utf-8') as f:
            previo = json.load(f).get('features', [])
    except FileNotFoundError:
        previo = []
    nuevos = []
    for grupo, pasadas in sorted(grupos.items()):
        coords, metros = fusionar(pasadas)
        nombre = Counter(p['nombre'] for p in pasadas).most_common(1)[0][0]
        disp = sorted({p['dispositivo'] for p in pasadas if p['dispositivo']})
        nuevos.append({
            'type': 'Feature',
            'geometry': {'type': 'LineString', 'coordinates': [[round(x, 6), round(y, 6)] for x, y in coords]},
            'properties': {'id': grupo, 'nombre': nombre, 'metros': round(metros), 'grabaciones': len(pasadas), 'dispositivos': disp},
        })
        print(f'{nombre}: {len(pasadas)} grabaciones, {len(disp) or 1} teléfono(s), {round(metros)} m, {len(coords)} puntos')
    hechos = {f['properties']['id'] for f in nuevos}
    final = [f for f in previo if f.get('properties', {}).get('id') not in hechos] + nuevos
    with open(a.salida, 'w', encoding='utf-8') as f:
        json.dump({'type': 'FeatureCollection', 'features': final}, f, ensure_ascii=False, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
