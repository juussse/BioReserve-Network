"""
Pone la foto del dron en el mapa, alineada con los senderos y puntos grabados con GPS.

Uso: python3 scripts/foto-dron.py
Entrada: scripts/datos/dron/foto.jpg
Salida:  assets/mapa/foto-dron.webp (con orilla transparente) e imprime x, y, ancho, alto para src/mapa/fotoDron.ts

Alineación: PARES son puntos que se ven en la foto (px) y en la red de senderos/puntos (metros respecto
a LON0, LAT0; x al este, y al sur). Con ellos se ajusta una transformación afín (giro, escala, inclinación).
Con una foto nueva hay que volver a marcar los PARES.
"""
import json, math, os
import numpy as np, cv2
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..')
MUNDO = 256 * 2 ** 17
ORIGEN_LONLAT = (-97.54348754882812, 16.02568565580905)   # igual que src/mapa/geo.ts
RESERVA = (1782.44, 5221.78)                              # igual que src/mapa/entorno.ts
LON0, LAT0 = -97.5102, 15.9671
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574.0
PPU = 10                                                 # px por unidad del mapa
UTIL = (45, 1165, 0, 1600)                               # parte de la foto sin el marco de la pantalla
ORILLA_M = 8                                             # metros de orilla difuminada

# (metros) <-> (px de la foto)
PARES = [((-14.4, -63.1), (140, 400)),    # esquina arriba-izquierda del lazo grande
         ((-35.6, 4.4), (105, 1215)),     # esquina abajo-izquierda del lazo
         ((-3.1, 26.9), (510, 1370)),     # cruce junto a la cabaña 1
         ((24.4, -38.8), (685, 560)),     # camino central, arriba
         ((12.5, 4.8), (675, 1110)),      # camino central, abajo
         ((30.6, -62.9), (640, 265)),     # entrada
         ((-4.6, 27.3), (560, 1390)),     # cabaña 1
         ((4.5, 27.9), (680, 1385)),      # cabaña 2
         ((13.4, 35.3), (795, 1390))]     # cabaña 3


def crudo(lon, lat):
    return ((lon + 180) / 360 * MUNDO, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * MUNDO)


O = crudo(*ORIGEN_LONLAT)
M = np.float32([a for a, b in PARES])
F = np.float32([b for a, b in PARES])
T, _ = cv2.estimateAffine2D(M, F, method=cv2.LMEDS)       # metros -> px de la foto
err = np.hypot(*((np.c_[M, np.ones(len(M))] @ T.T) - F).T) / math.hypot(T[0, 0], T[1, 0])
print('error por punto (m):', np.round(err, 1))

foto = cv2.imread(os.path.join(AQUI, 'datos', 'dron', 'foto.jpg'))
X0, X1, Y0, Y1 = UTIL
Ti = cv2.invertAffineTransform(T)
esq = np.c_[np.float32([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]), np.ones(4)] @ Ti.T


def m_a_u(mx, my):
    x, y = crudo(mx / KX + LON0, LAT0 - my / KY)
    return x - O[0], y - O[1]


uu = np.array([m_a_u(*p) for p in esq])
ux0, uy0 = np.floor(uu.min(0))
ux1, uy1 = np.ceil(uu.max(0))
W, H = int((ux1 - ux0) * PPU), int((uy1 - uy0) * PPU)
gx, gy = np.meshgrid((np.arange(W) + 0.5) / PPU + ux0, (np.arange(H) + 0.5) / PPU + uy0)
lon = (gx + O[0]) / MUNDO * 360 - 180
lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (gy + O[1]) / MUNDO))))
mx, my = (lon - LON0) * KX, (LAT0 - lat) * KY
px = (T[0, 0] * mx + T[0, 1] * my + T[0, 2]).astype(np.float32)
py = (T[1, 0] * mx + T[1, 1] * my + T[1, 2]).astype(np.float32)
img = cv2.remap(cv2.GaussianBlur(foto, (0, 0), 0.9), px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
d = np.minimum.reduce([px - X0, X1 - px, py - Y0, Y1 - py]) / math.hypot(T[0, 0], T[1, 0])
a = np.clip(d / ORILLA_M, 0, 1)
a = a * a * (3 - 2 * a)

# color parecido al mapa de la reserva que queda debajo (la foto de una pantalla sale morada)
mos = np.zeros((4 * 768, 10 * 768, 3), np.uint8)
carpeta = os.path.join(RAIZ, 'scripts', 'datos', 'entorno', 'reserva')
for n in os.listdir(carpeta):
    if n[0].isdigit():
        f, c = map(int, n[:-4].split('-'))
        t = cv2.imread(os.path.join(carpeta, n))
        mos[f * 768:f * 768 + t.shape[0], c * 768:c * 768 + t.shape[1]] = t
lx0, ly0 = ux0 - RESERVA[0], uy0 - RESERVA[1]
ref = cv2.resize(mos[int(ly0 * 3):int((ly0 + uy1 - uy0) * 3), int(lx0 * 3):int((lx0 + ux1 - ux0) * 3)], (W, H))
L1 = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
L2 = cv2.cvtColor(ref, cv2.COLOR_BGR2LAB).astype(np.float32)
m = a > 0.6
for ch, fuerza in ((0, 0.5), (1, 0.85), (2, 0.85)):
    t = (L1[..., ch] - L1[..., ch][m].mean()) / L1[..., ch][m].std() * L2[..., ch][m].std() + L2[..., ch][m].mean()
    L1[..., ch] = L1[..., ch] * (1 - fuerza) + t * fuerza
res = cv2.cvtColor(np.clip(L1, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
res = cv2.addWeighted(res, 1.25, cv2.GaussianBlur(res, (0, 0), 1.5), -0.25, 0)
rgba = np.dstack([res[..., ::-1], (a * 255).astype(np.uint8)])
Image.fromarray(rgba).save(os.path.join(RAIZ, 'assets', 'mapa', 'foto-dron.webp'), quality=82, method=6)
print(json.dumps({'x': ux0, 'y': uy0, 'ancho': ux1 - ux0, 'alto': uy1 - uy0}))
