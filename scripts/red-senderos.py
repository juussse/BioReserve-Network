"""
Uso: python3 scripts/red-senderos.py export.geojson src/contenido/senderos.json [umbral_m]

Convierte una grabación con idas y vueltas en una red de senderos: lo que pasa a menos de UMBRAL
metros de otra pasada es el mismo camino (se promedia); lo que está más lejos es un camino distinto."""
import json, math, sys
import numpy as np, cv2
from skimage.morphology import skeletonize, remove_small_holes
from skan import Skeleton
from scipy.ndimage import gaussian_filter1d

UMBRAL, RES, SALTO_MAX, ESPOLON, HUECO = 3.0, 0.25, 30.0, 4.0, 25.0  # metros, m/px, m, m, m²

def rdp(c, tol):
    if len(c) < 3: return c
    a, b = c[0], c[-1]; ab = b - a; n = np.hypot(*ab) or 1e-9
    d = np.abs(ab[0] * (c[:, 1] - a[1]) - ab[1] * (c[:, 0] - a[0])) / n
    i = int(d.argmax())
    if d[i] <= tol: return np.array([a, b])
    return np.vstack([rdp(c[:i + 1], tol)[:-1], rdp(c[i:], tol)])

entrada, salida = sys.argv[1], sys.argv[2]
if len(sys.argv) > 3:
    UMBRAL = float(sys.argv[3])
datos = json.load(open(entrada))
lineas = [f for f in datos['features'] if f['geometry']['type'] == 'LineString']
lat0 = np.mean([c[1] for f in lineas for c in f['geometry']['coordinates']])
KX, KY = 111320 * math.cos(math.radians(lat0)), 110574.0
lon0 = np.median([c[0] for f in lineas for c in f['geometry']['coordinates']])
lat_0 = np.median([c[1] for f in lineas for c in f['geometry']['coordinates']])
a_m = lambda c: np.stack([(c[:, 0] - lon0) * KX, (lat_0 - c[:, 1]) * KY], 1)
a_geo = lambda m: np.stack([m[:, 0] / KX + lon0, lat_0 - m[:, 1] / KY], 1)

# 1. pasadas en metros, sin saltos imposibles del GPS (se corta la línea donde brinca)
tramos = []
for f in lineas:
    m = a_m(np.array(f['geometry']['coordinates'], float))
    corte = np.nonzero(np.hypot(*np.diff(m, axis=0).T) > SALTO_MAX)[0]
    for t in np.split(m, corte + 1):
        if len(t) >= 2: tramos.append(t)
quitados = sum(len(f['geometry']['coordinates']) for f in lineas) - sum(len(t) for t in tramos)
todo = np.vstack(tramos)
o = todo.min(0) - 10
W, H = (np.ceil((todo.max(0) - o + 10) / RES)).astype(int)

# 2. cada pasada se dibuja con UMBRAL de ancho: las que quedan a menos de UMBRAL se juntan en una franja
franja = np.zeros((H, W), np.uint8)
for t in tramos:
    cv2.polylines(franja, [((t - o) / RES * 16).astype(np.int32)], False, 1, int(round(UMBRAL / RES)), cv2.LINE_8, 4)
franja = remove_small_holes(franja.astype(bool), max_size=int(HUECO / RES ** 2))

# 3. el centro de cada franja es el camino; se quitan espolones cortos
esq = skeletonize(franja)
sk = Skeleton(esq)
coords = [sk.path_coordinates(i) for i in range(sk.n_paths)]
grado = np.zeros_like(esq, int)
ys, xs = np.nonzero(esq)
for y, x in zip(ys, xs):
    grado[y, x] = esq[max(0, y-1):y+2, max(0, x-1):x+2].sum() - 1
caminos = []
for c in coords:
    largo = np.hypot(*np.diff(c, axis=0).T).sum() * RES
    punta = grado[tuple(c[0].astype(int))] == 1 or grado[tuple(c[-1].astype(int))] == 1
    if punta and largo < ESPOLON: continue
    m = c[:, ::-1] * RES + o
    if len(m) > 7:
        s = np.stack([gaussian_filter1d(m[:, 0], 4, mode='nearest'), gaussian_filter1d(m[:, 1], 4, mode='nearest')], 1)
        s[0], s[-1] = m[0], m[-1]; m = s
    caminos.append(rdp(m, 0.25))

total = sum(np.hypot(*np.diff(c, axis=0).T).sum() for c in caminos)
grab = sum(np.hypot(*np.diff(t, axis=0).T).sum() for t in tramos)
feats = []
for i, c in enumerate(sorted(caminos, key=lambda c: -np.hypot(*np.diff(c, axis=0).T).sum())):
    g = a_geo(c)
    feats.append({'type': 'Feature', 'geometry': {'type': 'LineString', 'coordinates': [[round(x, 7), round(y, 7)] for x, y in g]},
                  'properties': {'tipo': 'sendero', 'id': f'sendero-red-{i + 1}', 'nombre': 'Sendero', 'grupo': 'sendero',
                                 'metros': round(float(np.hypot(*np.diff(c, axis=0).T).sum()), 1)}})
json.dump({'type': 'FeatureCollection', 'features': feats}, open(salida, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({'puntos_quitados_por_salto': quitados, 'metros_grabados': round(grab), 'tramos_de_camino': len(feats),
                  'metros_de_red': round(total), 'umbral_m': UMBRAL}))
