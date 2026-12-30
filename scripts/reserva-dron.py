"""
Redibuja la zona de las cabañas con el estilo del mapa (scripts/mapa-realista.py) usando la foto del dron
como guía: de la foto se sacan vegetación, caminos, techos y construcciones, y se dibujan con las copas,
la tierra y los caminos del mapa. La foto no se pega.

Uso: python3 scripts/reserva-dron.py   (después: python3 scripts/mapa-entorno.py para fundir orillas)
Entrada: scripts/datos/dron/foto.jpg y scripts/datos/entorno/reserva-original/ (teselas de mapa-realista.py)
Salida:  scripts/datos/entorno/reserva/ (las mismas teselas con la zona redibujada)

Alineación: PARES son puntos que se ven en la foto (px) y en la red de senderos/puntos grabados con GPS
(metros respecto a LON0, LAT0; x al este, y al sur). Con una foto nueva hay que volver a marcarlos.
"""
import math, os, shutil
import numpy as np, cv2

AQUI = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(AQUI, 'datos', 'entorno')
ORIG, SAL = os.path.join(D, 'reserva-original'), os.path.join(D, 'reserva')
MUNDO = 256 * 2 ** 17
NO = (-97.524364, 15.971832)          # esquina noroeste de la imagen de la reserva (mapa-realista.py)
ESC, TES = 3, 256                     # px por unidad y unidades por tesela de la reserva
LON0, LAT0 = -97.5102, 15.9671
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574.0
UTIL = (45, 1165, 0, 1600)            # parte de la foto sin el marco de la pantalla
ORILLA_M = 8
# Ajustes locales después de la alineación: (punto del dibujo, a dónde debe ir, alcance), en metros.
# El primero lleva la orilla del baño de hombres al vértice que marca la ruta grabada (punto 91).
AJUSTES = [((5.83, 12.51), (4.28, 9.07), 15.0)]
# Baños: dos rectángulos con muros a los lados del camino central (px de la foto: x0, y0, x1, y1)
BANOS = {'hombres': (522, 1148, 665, 1282), 'mujeres': (708, 1145, 845, 1275)}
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


O = crudo(*NO)
M = np.float32([a for a, b in PARES])
F = np.float32([b for a, b in PARES])
T, _ = cv2.estimateAffine2D(M, F, method=cv2.LMEDS)       # metros -> px de la foto
s_foto = math.hypot(T[0, 0], T[1, 0])                     # px de foto por metro
print('error por punto (m):', np.round(np.hypot(*((np.c_[M, np.ones(len(M))] @ T.T) - F).T) / s_foto, 1))

# ---- clases en la foto (a su resolución)
foto = cv2.imread(os.path.join(AQUI, 'datos', 'dron', 'foto.jpg')).astype(np.float32)
b, g, r = [cv2.GaussianBlur(foto[..., i], (0, 0), 2) for i in range(3)]
lab = cv2.cvtColor(foto.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
L = cv2.GaussianBlur(lab[..., 0], (0, 0), 2)
croma = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)


def limpiar(m, abrir, area):
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((abrir, abrir), np.uint8))
    n, et, st, _ = cv2.connectedComponentsWithStats(m, 8)
    return np.isin(et, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= area]).astype(np.float32)


def techos(m):
    # solo manchas compactas del tamaño de un techo (las cabañas); la tierra rojiza no
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, et, st, _ = cv2.connectedComponentsWithStats(m, 8)
    ok = []
    for i in range(1, n):
        area, w_, h_ = st[i, cv2.CC_STAT_AREA], st[i, cv2.CC_STAT_WIDTH], st[i, cv2.CC_STAT_HEIGHT]
        if 1500 <= area <= 20000 and area / (w_ * h_) > 0.6 and 0.5 < w_ / h_ < 2:
            ok.append(i)
    return np.isin(et, ok).astype(np.float32)


techo = techos((r > g + 30) & (r > b + 45) & (L > 90))
# cada techo como rectángulo a cuatro aguas: cada caída con su propia luz (sol del noroeste)
techoLuz = np.ones_like(L)
n_, et_, st_, cen_ = cv2.connectedComponentsWithStats(techo.astype(np.uint8), 8)
techo = np.zeros_like(L)
for i in range(1, n_):
    x, y, w_, h_ = st_[i, :4]
    x0_, y0_, x1_, y1_ = x + 3, y + 3, x + w_ - 3, y + h_ - 3
    cx_, cy_ = (x0_ + x1_) / 2, (y0_ + y1_) / 2
    cv2.rectangle(techo, (x0_, y0_), (x1_, y1_), 1.0, -1)
    lado = min(x1_ - x0_, y1_ - y0_) / 2
    c1, c2 = (cx_ - (x1_ - x0_) / 2 + lado, cy_), (cx_ + (x1_ - x0_) / 2 - lado, cy_)
    for pts, v in (([(x0_, y0_), (x1_, y0_), c2, c1], 1.1), ([(x1_, y0_), (x1_, y1_), c2], 0.92),
                   ([(x0_, y1_), (x1_, y1_), c2, c1], 0.8), ([(x0_, y0_), (x0_, y1_), c1], 1.02)):
        cv2.fillPoly(techoLuz, [np.int32(pts)], v)
    cv2.line(techoLuz, (int(c1[0]), int(c1[1])), (int(c2[0]), int(c2[1])), 0.75, 3)
obra = np.zeros_like(L)
for x0_, y0_, x1_, y1_ in BANOS.values():
    obra[y0_:y1_, x0_:x1_] = 1
# caminos: campo suave que sigue lo claro de la foto (tierra pisada), sin cortarlo en manchas
dif = L - cv2.GaussianBlur(L, (0, 0), 30)
camino = np.clip((dif - 5) / 12, 0, 1) * np.clip((r - g + 4) / 10, 0, 1) * (1 - techo) * (1 - obra)
camino = cv2.GaussianBlur(camino, (0, 0), 3)
camino = np.clip((camino - 0.47) / 0.2, 0, 1)
camino = camino * limpiar(camino > 0.5, 3, 1500)
veg = ((g > r + 2) & (g > b)).astype(np.float32)
veg = limpiar(cv2.GaussianBlur(veg, (0, 0), 3) > 0.5, 3, 120) * (1 - camino) * (1 - techo) * (1 - obra)
color = cv2.GaussianBlur(foto, (0, 0), 2.2)

# ---- de px de la reserva (3 por unidad) a px de la foto
X0, X1, Y0, Y1 = UTIL
esq = np.c_[np.float32([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]), np.ones(4)] @ cv2.invertAffineTransform(T).T


def m_a_px(mx, my):
    x, y = crudo(mx / KX + LON0, LAT0 - my / KY)
    return (x - O[0]) * ESC, (y - O[1]) * ESC


pp = np.array([m_a_px(*p) for p in esq])
ax0, ay0 = np.floor(pp.min(0)).astype(int) - 2
ax1, ay1 = np.ceil(pp.max(0)).astype(int) + 2
W, H = ax1 - ax0, ay1 - ay0
gx, gy = np.meshgrid(np.arange(W) + ax0 + 0.5, np.arange(H) + ay0 + 0.5)
lon = (gx / ESC + O[0]) / MUNDO * 360 - 180
lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (gy / ESC + O[1]) / MUNDO))))
mx, my = (lon - LON0) * KX, (LAT0 - lat) * KY
for (qx, qy), (vx, vy), alc in AJUSTES:           # cada pixel toma lo que había antes del ajuste
    w_ = np.exp(-((mx - vx) ** 2 + (my - vy) ** 2) / (2 * alc ** 2))
    mx, my = mx - (vx - qx) * w_, my - (vy - qy) * w_
px = (T[0, 0] * mx + T[0, 1] * my + T[0, 2]).astype(np.float32)
py = (T[1, 0] * mx + T[1, 1] * my + T[1, 2]).astype(np.float32)
lleva = lambda a: cv2.remap(a, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
cVeg, cCam, cTecho, cObra = (np.clip(lleva(m), 0, 1) for m in (veg, camino, techo, obra))
cTLuz = lleva(techoLuz)
cCol, cL = lleva(color), lleva(L)
dist = np.minimum.reduce([px - X0, X1 - px, py - Y0, Y1 - py]) / s_foto
alfa = np.clip(dist / ORILLA_M, 0, 1)
alfa = (alfa * alfa * (3 - 2 * alfa))[..., None]

# ---- dibujo con el estilo del mapa
rng = np.random.default_rng(7)
tono = lambda c: np.array(c[::-1], np.float32)       # RGB -> BGR


def ruido(tam, semilla):
    q = np.random.default_rng(semilla).random((H // tam + 3, W // tam + 3)).astype(np.float32)
    return cv2.resize(q, ((W // tam + 3) * tam, (H // tam + 3) * tam), interpolation=cv2.INTER_CUBIC)[:H, :W]


mV = cv2.GaussianBlur(cVeg, (0, 0), 1.5)[..., None]
mC = cv2.GaussianBlur(cCam, (0, 0), 0.8)[..., None]
mTe = cv2.GaussianBlur(cTecho, (0, 0), 0.7)[..., None]
mO = cv2.GaussianBlur(cObra, (0, 0), 0.7)[..., None]

# copas: círculos sobre la vegetación de la foto (mismo tamaño que en el resto del mapa) y matas sueltas
altura = np.zeros((H, W), np.float32)
ys, xs = np.nonzero(cVeg > 0.5)
for i in rng.choice(len(xs), size=min(len(xs), int(len(xs) / 18)), replace=False):
    cv2.circle(altura, (int(xs[i] * 16), int(ys[i] * 16)), int(rng.uniform(2.0, 4.6) * ESC * 16), float(rng.uniform(0.55, 1.0)), -1, cv2.LINE_AA, 4)
ys, xs = np.nonzero((cVeg < 0.2) & (cCam < 0.2) & (cTecho < 0.2) & (cObra < 0.2) & (ruido(40, 3) > 0.55))
for i in rng.choice(len(xs), size=min(len(xs), int(len(xs) / 900)), replace=False):
    cv2.circle(altura, (int(xs[i] * 16), int(ys[i] * 16)), int(rng.uniform(1.0, 2.2) * ESC * 16), float(rng.uniform(0.5, 0.9)), -1, cv2.LINE_AA, 4)
altura = cv2.GaussianBlur(altura, (0, 0), 0.9 * ESC) * (1 - mC[..., 0]) * (1 - mTe[..., 0]) * (1 - mO[..., 0])
relieve = cv2.filter2D(altura, -1, np.array([[1, 0.5, 0], [0.5, 0, -0.5], [0, -0.5, -1]], np.float32))
sombra = cv2.GaussianBlur(np.roll(np.roll(altura, 2 * ESC, 0), 2 * ESC, 1), (0, 0), ESC) - altura
luzV = np.clip(0.74 + 0.36 * altura + 1.5 * relieve - 0.22 * np.clip(sombra, 0, 1), 0.52, 1.35)[..., None]
copa = np.clip(altura * 1.6, 0, 1)[..., None]

luzT = (0.9 + 0.12 * ruido(3 * ESC, 4) + 0.08 * ruido(18 * ESC, 5))[..., None]
# base: el mapa original de esa zona (mismo tono que el resto); solo se le quitan sus árboles inventados
base = np.zeros((H, W, 3), np.float32)
for n in os.listdir(ORIG):
    if n[0].isdigit():
        f_, c_ = map(int, n[:-4].split('-'))
        t_ = cv2.imread(os.path.join(ORIG, n)).astype(np.float32)
        tx_, ty_ = c_ * TES * ESC, f_ * TES * ESC
        x0_, y0_ = max(ax0, tx_), max(ay0, ty_)
        x1_, y1_ = min(ax1, tx_ + t_.shape[1]), min(ay1, ty_ + t_.shape[0])
        if x0_ < x1_ and y0_ < y1_:
            base[y0_ - ay0:y1_ - ay0, x0_ - ax0:x1_ - ax0] = t_[y0_ - ty_:y1_ - ty_, x0_ - tx_:x1_ - tx_]
tierra = cv2.GaussianBlur(base, (0, 0), 6 * ESC)            # tono del terreno sin las copas
out = (tierra * 0.8 + tono((150, 140, 96)) * 0.2) * luzT
out = out * (1 - 0.25 * np.clip(sombra, 0, 1)[..., None])
out = out * (1 - copa) + (tono((46, 82, 44)) * 0.85 + tierra * 0.15) * luzV * copa                                       # copas
borde = np.clip(cv2.GaussianBlur(cv2.dilate(cCam, np.ones((3, 3), np.uint8)), (0, 0), 1.2)[..., None] - mC, 0, 1)
out = out * (1 - borde * 0.35) + tono((150, 128, 92)) * borde * 0.35                              # orilla del camino
out = out * (1 - 0.7 * mC) + tono((190, 172, 132)) * (0.95 + 0.05 * ruido(ESC, 6))[..., None] * 0.7 * mC   # caminos
luz = np.clip((cL - 140) / 160 + 1, 0.85, 1.12)[..., None]
sombraO = np.clip(np.roll(np.roll(mO, 2 * ESC, 0), 2 * ESC, 1) - mO, 0, 1)
out = out * (1 - 0.3 * sombraO)                                                                  # sombra de los muros
out = out * (1 - mO) + tono((176, 168, 150)) * mO                                                # piso de los baños
muro = np.clip(mO - cv2.erode(mO, np.ones((2 * ESC, 2 * ESC), np.uint8))[..., None], 0, 1)
out = out * (1 - muro) + tono((214, 208, 194)) * muro                                            # muros
out = out * (1 - 0.3 * np.clip(np.roll(np.roll(mTe, 2 * ESC, 0), 2 * ESC, 1) - mTe, 0, 1))
out = out * (1 - mTe) + tono((182, 104, 70)) * cTLuz[..., None] * mTe                                         # techos de teja

# ---- a las teselas
for n in os.listdir(ORIG):
    shutil.copy(os.path.join(ORIG, n), os.path.join(SAL, n))
cambiadas = []
for n in sorted(os.listdir(ORIG)):
    if not n[0].isdigit():
        continue
    f, c = map(int, n[:-4].split('-'))
    t = cv2.imread(os.path.join(ORIG, n)).astype(np.float32)
    tx, ty = c * TES * ESC, f * TES * ESC
    x0, y0 = max(ax0, tx), max(ay0, ty)
    x1, y1 = min(ax1, tx + t.shape[1]), min(ay1, ty + t.shape[0])
    if x0 >= x1 or y0 >= y1:
        continue
    zona = t[y0 - ty:y1 - ty, x0 - tx:x1 - tx]
    a = alfa[y0 - ay0:y1 - ay0, x0 - ax0:x1 - ax0]
    t[y0 - ty:y1 - ty, x0 - tx:x1 - tx] = zona * (1 - a) + out[y0 - ay0:y1 - ay0, x0 - ax0:x1 - ax0] * a
    cv2.imwrite(os.path.join(SAL, n), np.clip(t, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
    cambiadas.append(n)

# vista general (media resolución)
gen = cv2.imread(os.path.join(ORIG, 'general.jpg')).astype(np.float32)
e = gen.shape[1] / 2371
gx0, gy0 = int(ax0 / ESC * e), int(ay0 / ESC * e)
gw, gh = int(W / ESC * e), int(H / ESC * e)
chico = cv2.resize(out, (gw, gh), interpolation=cv2.INTER_AREA)
ac = cv2.resize(alfa[..., 0], (gw, gh), interpolation=cv2.INTER_AREA)[..., None]
gen[gy0:gy0 + gh, gx0:gx0 + gw] = gen[gy0:gy0 + gh, gx0:gx0 + gw] * (1 - ac) + chico * ac
cv2.imwrite(os.path.join(SAL, 'general.jpg'), np.clip(gen, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
cv2.imwrite('/tmp/reserva_dron_vista.jpg', cv2.resize(np.clip(out * alfa + 40 * (1 - alfa), 0, 255).astype(np.uint8), None, fx=2, fy=2))
print('teselas redibujadas:', cambiadas)
