"""Genera las teselas del mapa realista a partir de la imagen Sentinel-2 y de mapaBase.json.

Uso: python3 scripts/mapa-realista.py RUTA/sat.png X0 Y0
X0 y Y0 son la esquina noroeste de sat.png en píxeles del nivel 17 (Web Mercator).
La imagen es de Sentinel-2 cloudless 2016 de EOX (CC BY 4.0): da los colores reales.
El detalle fino (copas de árboles, arena, oleaje) es una textura generada encima, no una foto.
"""
import json, math, sys, os
import numpy as np, cv2
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = json.load(open(os.path.join(RAIZ, 'src/contenido/mapaBase.json')))
SALIDA = os.path.join(RAIZ, 'assets/mapa')
ESCALA = 3      # píxeles por unidad del mapa (1 unidad = 1.148 m)
TESELA = 256    # unidades por tesela
N = 256 * 2 ** 17

def crudo(lon, lat):
    return ((lon + 180) / 360 * N, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N)

OX, OY = crudo(BASE['limites']['oeste'], BASE['limites']['norte'])
EX, EY = crudo(BASE['limites']['este'], BASE['limites']['sur'])
W, H = math.ceil(EX - OX), math.ceil(EY - OY)

def xy(p):
    x, y = crudo(*p)
    return ((x - OX) * ESCALA, (y - OY) * ESCALA)

def ruido(h, w, tam, semilla):
    """Ruido suave: valores al azar en una rejilla, ampliados y suavizados."""
    r = np.random.default_rng(semilla).random((max(2, h // tam + 2), max(2, w // tam + 2))).astype(np.float32)
    return cv2.resize(r, (w + 2 * tam, h + 2 * tam), interpolation=cv2.INTER_CUBIC)[tam:tam + h, tam:tam + w]

def principal(ruta_sat, x0, y0):
    sat = cv2.cvtColor(cv2.imread(ruta_sat), cv2.COLOR_BGR2RGB).astype(np.float32)
    ax, ay = int(round(OX - x0)), int(round(OY - y0))
    rec = np.zeros((H, W, 3), np.float32)
    g = sat[max(ay, 0):ay + H, max(ax, 0):ax + W]
    rec[:g.shape[0], :g.shape[1]] = g
    Hs, Ws = H * ESCALA, W * ESCALA
    img = cv2.resize(rec, (Ws, Hs), interpolation=cv2.INTER_CUBIC)
    img = cv2.GaussianBlur(img, (0, 0), ESCALA * 0.8)
    # Sentinel-2 cloudless viene oscuro: se aclara y se le da más vida.
    img = np.clip((img / 255) ** 0.78 * 255 * 1.12, 0, 255)

    def mascara(poligonos, cerrar=True):
        m = np.zeros((Hs, Ws), np.uint8)
        for p in poligonos:
            pts = np.array([xy(q) for q in p], np.float32) * 16
            cv2.fillPoly(m, [pts.astype(np.int32)], 255, lineType=cv2.LINE_AA, shift=4)
        return m

    costa = BASE['costa']; dunas = BASE['dunas']
    mar = mascara([costa + [[costa[-1][0] + 0.05, costa[-1][1]], [costa[-1][0] + 0.05, 15.93], [costa[0][0] - 0.05, 15.93], [costa[0][0] - 0.05, costa[0][1]]]])
    playa = mascara([dunas + costa[::-1]]) & ~mar
    veg = np.zeros((Hs, Ws), np.uint8)
    for v in BASE['vegetacion']:
        anillos = [np.array([xy(q) for q in a], np.float32) * 16 for a in v]
        m = np.zeros_like(veg)
        cv2.fillPoly(m, [a.astype(np.int32) for a in anillos], 255, lineType=cv2.LINE_AA, shift=4)
        veg |= m
    suave = lambda m, s: cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), s)[..., None]
    mV, mP, mM = suave(veg, ESCALA * 2.5), suave(playa, ESCALA * 1.2), suave(mar, ESCALA * 1.5)
    mT = np.clip(1 - mV - mP - mM, 0, 1)

    # Copas de árboles: muchas copas redondas que se enciman, iluminadas desde el noroeste.
    rng = np.random.default_rng(11)
    altura = np.zeros((Hs, Ws), np.float32)
    densidad = ruido(Hs, Ws, ESCALA * 30, 12)
    def plantar(zona, cantidad, rmin, rmax):
        ys, xs = np.nonzero(zona[::4, ::4])
        if not len(xs):
            return
        elegidos = rng.choice(len(xs), size=min(cantidad, len(xs)), replace=False)
        for k in elegidos:
            x, y = int(xs[k] * 4), int(ys[k] * 4)
            r = int(rng.uniform(rmin, rmax) * ESCALA)
            cv2.circle(altura, (x, y), r, float(rng.uniform(0.55, 1.0)), -1, cv2.LINE_AA)
    plantar(veg > 127, 26000, 2.2, 5.5)
    plantar((veg < 30) & (playa < 30) & (mar < 30) & (densidad > 0.62), 2600, 1.6, 3.8)
    altura = cv2.GaussianBlur(altura, (0, 0), ESCALA * 0.9)
    relieve = cv2.filter2D(altura, -1, np.array([[1, 0.5, 0], [0.5, 0, -0.5], [0, -0.5, -1]], np.float32))
    sombra = cv2.GaussianBlur(np.roll(np.roll(altura, ESCALA * 2, 0), ESCALA * 2, 1), (0, 0), ESCALA) - altura
    luzV = np.clip(0.74 + 0.36 * altura + 1.5 * relieve - 0.22 * np.clip(sombra, 0, 1), 0.52, 1.35)
    arboles = np.clip(altura * 1.6, 0, 1)[..., None]
    # Tierra con matorral: grano fino y algunas manchas.
    luzT = 0.9 + 0.12 * ruido(Hs, Ws, ESCALA * 3, 4) + 0.08 * ruido(Hs, Ws, ESCALA * 18, 5)
    # Arena: grano muy fino; más oscura y húmeda junto al agua.
    luzP = 0.96 + 0.06 * ruido(Hs, Ws, ESCALA, 6)
    hum = cv2.GaussianBlur((cv2.dilate(mar, np.ones((ESCALA * 7, ESCALA * 7), np.uint8)) & playa).astype(np.float32) / 255, (0, 0), ESCALA * 3)[..., None]
    # Mar: espuma en la orilla y franjas suaves de oleaje.
    dist = cv2.distanceTransform((mar > 127).astype(np.uint8), cv2.DIST_L2, 5) / ESCALA
    ola = (np.sin(dist * 0.55 + ruido(Hs, Ws, ESCALA * 20, 7) * 6) * 0.5 + 0.5) * np.exp(-dist / 45)
    espuma = (np.exp(-dist / 4.0) * (0.55 + 0.45 * ruido(Hs, Ws, ESCALA * 2, 8)))[..., None]

    tono = lambda c: np.array(c, np.float32)
    salida = img.copy()
    salida = salida * (1 - mV) + (salida * 0.55 + tono([46, 82, 44]) * 0.45) * luzV[..., None] * mV
    salida = salida * (1 - mT) + (salida * 0.7 + tono([150, 140, 96]) * 0.3) * luzT[..., None] * mT
    # Árboles sueltos en el matorral.
    sueltos = arboles * mT
    salida = salida * (1 - sueltos) + (tono([52, 84, 46]) * np.clip(luzV, 0.4, 1.4)[..., None]) * sueltos
    salida = salida * (1 - 0.25 * np.clip(sombra, 0, 1)[..., None] * mT)
    arena = (salida * 0.35 + tono([228, 212, 170]) * 0.65) * luzP[..., None]
    arena = arena * (1 - hum * 0.35) + tono([170, 150, 110]) * hum * 0.35
    salida = salida * (1 - mP) + arena * mP
    agua = salida * 0.5 + tono([34, 96, 122]) * 0.5
    agua = agua * (0.94 + 0.1 * ola[..., None]) + tono([230, 240, 238]) * espuma * 0.7
    salida = salida * (1 - mM) + np.clip(agua, 0, 255) * mM

    # Caminos encima, nítidos.
    capa = salida.copy()
    for c in BASE['caminos']:
        pts = (np.array([xy(q) for q in c['puntos']], np.float32) * 16).astype(np.int32)
        if c['tipo'] == 'carretera':
            cv2.polylines(capa, [pts], False, (88, 86, 80), int(ESCALA * 9.5), cv2.LINE_AA, 4)
            cv2.polylines(capa, [pts], False, (132, 130, 124), int(ESCALA * 7), cv2.LINE_AA, 4)
        else:
            cv2.polylines(capa, [pts], False, (150, 128, 92), int(ESCALA * 5), cv2.LINE_AA, 4)
            cv2.polylines(capa, [pts], False, (196, 176, 136), int(ESCALA * 3.2), cv2.LINE_AA, 4)
    salida = capa
    nitida = cv2.addWeighted(salida, 1.35, cv2.GaussianBlur(salida, (0, 0), 2.0), -0.35, 0)
    salida = np.clip(nitida, 0, 255).astype(np.uint8)

    os.makedirs(SALIDA, exist_ok=True)
    for f in os.listdir(SALIDA):
        os.remove(os.path.join(SALIDA, f))
    paso = TESELA * ESCALA
    filas, cols = math.ceil(H / TESELA), math.ceil(W / TESELA)
    for i in range(filas):
        for j in range(cols):
            t = np.zeros((paso, paso, 3), np.uint8) + np.array([34, 96, 122], np.uint8)
            b = salida[i * paso:(i + 1) * paso, j * paso:(j + 1) * paso]
            t[:b.shape[0], :b.shape[1]] = b
            Image.fromarray(t).save(os.path.join(SALIDA, f'{i}-{j}.jpg'), quality=78, optimize=False, progressive=True)
    vista = cv2.resize(salida, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    Image.fromarray(vista).save(os.path.join(SALIDA, 'general.jpg'), quality=80)
    # Índice de teselas para la app.
    with open(os.path.join(RAIZ, 'src/mapa/teselas.ts'), 'w') as f:
        f.write('/** Generado por scripts/mapa-realista.py. No editar a mano. */\n')
        f.write(f'export const ANCHO = {W};\nexport const ALTO = {H};\nexport const TESELA = {TESELA};\n')
        f.write("export const GENERAL = require('../../assets/mapa/general.jpg');\n")
        f.write('export const TESELAS: { fila: number; col: number; fuente: number }[] = [\n')
        for i in range(filas):
            for j in range(cols):
                f.write(f"  {{ fila: {i}, col: {j}, fuente: require('../../assets/mapa/{i}-{j}.jpg') }},\n")
        f.write('];\n')
    print('listo', W, H, filas, cols)

if __name__ == '__main__':
    principal(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]))
