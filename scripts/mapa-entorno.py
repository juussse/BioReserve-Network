"""
Alrededores de la reserva para el mapa sin internet, con el mismo estilo que la reserva
(scripts/mapa-realista.py): colores de Sentinel-2 y encima copas de árboles, arena, oleaje y
caminos dibujados.

Entradas (scripts/datos/entorno/):
  sat14.png       teselas z14 de EOX Sentinel-2 cloudless 2020, columnas 3752-3755, filas 7452-7456
  caminos15.json  caminos y carretera de OpenStreetMap (líneas en píxeles z15 de osm15.png,
                  columnas 7506-7509, filas 14907-14911)
  ruta15.npy      ruta de llegada (fila, columna) en píxeles z15 de osm15.png
  reserva/        las teselas de la reserva tal como las deja mapa-realista.py

Salidas:
  assets/mapa/entorno/F-C.jpg   teselas de 512 unidades a 1 px por unidad
  assets/mapa/entorno.jpg       vista general (2.67 unidades por px)
  assets/mapa/F-C.jpg, general.jpg   las de la reserva, con las orillas fundidas en los alrededores
  src/mapa/teselasEntorno.ts

Imprime los valores para src/mapa/geo.ts (ORIGEN) y src/mapa/entorno.ts.
Correr después de mapa-realista.py (si este se vuelve a correr, copiar sus teselas a datos/entorno/reserva).
"""
import json, math, os
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter1d

AQUI = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(AQUI, 'datos', 'entorno')
SALIDA = os.path.join(AQUI, '..', 'assets', 'mapa')
MUNDO = 256 * 2 ** 17
X15, Y15 = 7506 * 256, 14907 * 256          # esquina de osm15.png en píxeles z15
ARRIBA, M = 120, 160                         # px z15: imagen nítida sobre osm15 y margen difuminado
x0, y0, x1, y1 = -M, -ARRIBA - M, 1024 + M, 1280 + M
ANCHO, ALTO = (x1 - x0) * 4, (y1 - y0) * 4  # unidades
ORIGEN = ((X15 + x0) * 4, (Y15 + y0) * 4)
UTIL = (M * 4, M * 4, (M + 1024) * 4, (M + ARRIBA + 1280) * 4)
T, PAD = 512, 128                            # unidades por tesela; borde extra al procesar
G = 0.5                                      # px por unidad de las capas globales
VISTA = 4 / 1.5                              # unidades por px de entorno.jpg
TES_RES, ESC_RES, FUNDIDO = 256, 3, 300


def crudo(lon, lat):
    return ((lon + 180) / 360 * MUNDO, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * MUNDO)


def inv(x, y):
    return (x / MUNDO * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / MUNDO)))))


R = crudo(-97.524364, 15.971832)
RX, RY = R[0] - ORIGEN[0], R[1] - ORIGEN[1]
RAN, RAL = 2371, 937

# ---------------------------------------------------------------- capas globales (2 unidades por px)
sat = cv2.cvtColor(cv2.imread(os.path.join(D, 'sat14.png')), cv2.COLOR_BGR2RGB).astype(np.float32)
# esquina de sat14 en unidades del mapa (cada px de z14 mide 8 unidades)
SUX, SUY = (3752 * 512 - X15 - x0) * 4, (7452 * 512 - Y15 - y0) * 4
GW, GH = int(ANCHO * G), int(ALTO * G)
aG = np.float32([[8 * G, 0, SUX * G], [0, 8 * G, SUY * G]])
llevar = lambda a, interp=cv2.INTER_CUBIC: cv2.warpAffine(a, aG, (GW, GH), flags=interp, borderMode=cv2.BORDER_REFLECT)

# Clases a partir del color: agua (mar y laguna), arena, vegetación verde; lo demás es tierra con matorral.
L0 = sat.mean(2)
media = cv2.blur(L0, (15, 15))
desv = np.sqrt(np.maximum(cv2.blur(L0 * L0, (15, 15)) - media * media, 0))
s = cv2.GaussianBlur(sat, (0, 0), 1.2)
r, g, b = s[..., 0], s[..., 1], s[..., 2]
L = s.mean(2)
agua = ((b > r + 8) & (b >= g - 4) & (L < 90)) | ((L < 30) & (g - r < 14) & (desv < 3)) | ((desv < 1.3) & (L < 35))
agua |= (b > 0.72 * g) & (r < 45) & (g < 110)          # mar poco profundo junto a la playa (verde azulado)
arena = (L > 95) & (r >= 0.9 * b) & ~agua
veg = (g > r + 5) & (g > b + 8) & ~agua & ~arena
# La rompiente junto al mar sale verdosa: si está pegada al agua y no es verde puro, es agua o arena, no selva.
cerca_mar = cv2.distanceTransform((~agua).astype(np.uint8), cv2.DIST_L2, 5) < 6
rompiente = veg & cerca_mar & (b > 0.55 * g)
agua |= rompiente & (L < 70)
arena |= rompiente & (L >= 70)
veg &= ~rompiente
satG = llevar(sat)
mascG = {k: np.clip(llevar(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.7), cv2.INTER_LINEAR), 0, 1)
         for k, m in (('agua', agua), ('arena', arena), ('veg', veg))}
distG = cv2.distanceTransform((mascG['agua'] > 0.5).astype(np.uint8), cv2.DIST_L2, 5) / G  # unidades


def ruido_global(tam, semilla):
    """Rejilla de valores al azar cada `tam` unidades; se lee con muestra() (interpolación cúbica)."""
    return np.random.default_rng(semilla).random((int(ALTO / tam) + 4, int(ANCHO / tam) + 4)).astype(np.float32), tam


RUIDOS = {k: ruido_global(t, k) for k, t in ((4, 3), (5, 18), (6, 1), (7, 20), (8, 2), (12, 30))}


def muestra(capa, tx, ty, n, ppu_capa, interp=cv2.INTER_CUBIC):
    """Recorte de una capa global para el cuadro de n×n unidades que empieza en (tx, ty), a 1 px por unidad."""
    u = (np.arange(n, dtype=np.float32) + tx + 0.5) * ppu_capa - 0.5
    v = (np.arange(n, dtype=np.float32) + ty + 0.5) * ppu_capa - 0.5
    mx, my = np.meshgrid(u, v)
    return cv2.remap(capa, mx, my, interp, borderMode=cv2.BORDER_REFLECT)


def ruido(k, tx, ty, n):
    rej, tam = RUIDOS[k]
    return muestra(rej, tx + tam, ty + tam, n, 1 / tam)


# Árboles: mismas copas que en la reserva (radio 2.2 a 5.5 unidades) y algunos sueltos en el matorral.
rng = np.random.default_rng(11)


def plantar(zona, densidad, rmin, rmax):
    ys, xs = np.nonzero(zona)
    n = rng.random(len(xs)) < densidad
    xs, ys = xs[n], ys[n]
    return np.stack([(xs + rng.random(len(xs))) / G, (ys + rng.random(len(xs))) / G,
                     rng.uniform(rmin, rmax, len(xs)), rng.uniform(0.55, 1.0, len(xs))], 1).astype(np.float32)


dens = muestra(RUIDOS[12][0], RUIDOS[12][1], RUIDOS[12][1], 1, 1)  # forma de llamada; abajo la capa completa
gy_, gx_ = np.mgrid[0:GH, 0:GW].astype(np.float32)
dens = cv2.remap(RUIDOS[12][0], (gx_ + 0.5) / G / 30 + 1 - 0.5, (gy_ + 0.5) / G / 30 + 1 - 0.5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
ARBOLES = np.vstack([
    plantar(mascG['veg'] > 0.5, 0.11, 2.2, 5.5),
    plantar((mascG['veg'] < 0.12) & (mascG['arena'] < 0.12) & (mascG['agua'] < 0.12) & (dens > 0.62), 0.03, 1.6, 3.8),
])
del gy_, gx_

# ---------------------------------------------------------------- caminos y ruta (en unidades del mapa)
def a_unidades(xy):
    return [((x - x0) * 4, (y - y0) * 4) for x, y in xy]


def alisar(c, sigma):
    c = np.asarray(c, float)
    if len(c) < 5:
        return c
    r_ = np.stack([gaussian_filter1d(c[:, 0], sigma, mode='nearest'), gaussian_filter1d(c[:, 1], sigma, mode='nearest')], 1)
    r_[0], r_[-1] = c[0], c[-1]
    return r_


def rdp(c, tol):
    c = np.asarray(c, float)
    if len(c) < 3:
        return c
    a, b_ = c[0], c[-1]
    ab = b_ - a
    n = np.hypot(*ab) or 1e-9
    d = np.abs(ab[0] * (c[:, 1] - a[1]) - ab[1] * (c[:, 0] - a[0])) / n
    i = int(d.argmax())
    if d[i] <= tol:
        return np.array([a, b_])
    return np.vstack([rdp(c[:i + 1], tol)[:-1], rdp(c[i:], tol)])


cam = json.load(open(os.path.join(D, 'caminos15.json')))
CAMINOS = [a_unidades(rdp(alisar(c, 1.5), 1.1).tolist()) for c in cam['caminos']]
CARRETERA = [a_unidades(rdp(alisar(c, 2.5), 0.6).tolist()) for c in cam['carretera']]
p = np.load(os.path.join(D, 'ruta15.npy'))
ex, ey = crudo(-97.5148, 15.9692)            # termina donde sale el camino que baja a la reserva
ex, ey = ex / 4 - X15, ey / 4 - Y15
p = p[:np.argmin((p[:, 1] - ex) ** 2 + (p[:, 0] - ey) ** 2) + 1]
rr = alisar(p[:, ::-1], 3)
RUTA = a_unidades(rr[::3].tolist() + [rr[-1].tolist()])


def lineas(img, tx, ty, ppu):
    """Caminos con los colores de la reserva y la carretera federal en gris. La ruta la dibuja la app (vector)."""
    f = 16 * ppu
    P = lambda ls: (np.array([((x - tx) * f, (y - ty) * f) for x, y in ls])).astype(np.int32)
    w = lambda u: max(1, int(round(u * ppu)))
    for ls in CAMINOS:
        cv2.polylines(img, [P(ls)], False, (150, 128, 92), w(5), cv2.LINE_AA, 4)
    for ls in CAMINOS:
        cv2.polylines(img, [P(ls)], False, (196, 176, 136), w(3.2), cv2.LINE_AA, 4)
    for ls in CARRETERA:
        cv2.polylines(img, [P(ls)], False, (88, 86, 80), w(12), cv2.LINE_AA, 4)
    for ls in CARRETERA:
        cv2.polylines(img, [P(ls)], False, (132, 130, 124), w(9), cv2.LINE_AA, 4)


# ---------------------------------------------------------------- dibujo de un cuadro (como mapa-realista.py)
tono = lambda c: np.array(c, np.float32)


def dibujar(tx, ty):
    n = T + 2 * PAD
    ox, oy = tx - PAD, ty - PAD
    img = muestra(satG, ox, oy, n, G)
    img = cv2.GaussianBlur(img, (0, 0), 0.8)
    img = np.clip((np.clip(img, 0, 255) / 255) ** 0.78 * 255 * 1.12, 0, 255)
    suave = lambda k, sg: cv2.GaussianBlur(np.clip(muestra(mascG[k], ox, oy, n, G, cv2.INTER_LINEAR), 0, 1), (0, 0), sg)[..., None]
    mV, mP, mM = suave('veg', 2.5), suave('arena', 1.2), suave('agua', 1.5)
    mT = np.clip(1 - mV - mP - mM, 0, 1)

    altura = np.zeros((n, n), np.float32)
    sel = ARBOLES[(ARBOLES[:, 0] > ox - 8) & (ARBOLES[:, 0] < ox + n + 8) & (ARBOLES[:, 1] > oy - 8) & (ARBOLES[:, 1] < oy + n + 8)]
    for x, y, rad, h in sel:
        cv2.circle(altura, (int((x - ox) * 16), int((y - oy) * 16)), int(rad * 16), float(h), -1, cv2.LINE_AA, 4)
    altura = cv2.GaussianBlur(altura, (0, 0), 0.9)
    relieve = cv2.filter2D(altura, -1, np.array([[1, 0.5, 0], [0.5, 0, -0.5], [0, -0.5, -1]], np.float32))
    sombra = cv2.GaussianBlur(np.roll(np.roll(altura, 2, 0), 2, 1), (0, 0), 1) - altura
    luzV = np.clip(0.74 + 0.36 * altura + 1.5 * relieve - 0.22 * np.clip(sombra, 0, 1), 0.52, 1.35)
    arboles = np.clip(altura * 1.6, 0, 1)[..., None]
    luzT = 0.9 + 0.12 * ruido(4, ox, oy, n) + 0.08 * ruido(5, ox, oy, n)
    luzP = 0.96 + 0.06 * ruido(6, ox, oy, n)
    marB = (mM[..., 0] > 0.5).astype(np.uint8) * 255
    hum = cv2.GaussianBlur(((cv2.dilate(marB, np.ones((7, 7), np.uint8)) > 0) & (mP[..., 0] > 0.5)).astype(np.float32), (0, 0), 3)[..., None]
    dist = muestra(distG, ox, oy, n, G, cv2.INTER_LINEAR)
    ola = (np.sin(dist * 0.55 + ruido(7, ox, oy, n) * 6) * 0.5 + 0.5) * np.exp(-dist / 45)
    espuma = (np.exp(-dist / 4.0) * (0.55 + 0.45 * ruido(8, ox, oy, n)))[..., None] * (mM > 0.3)

    out = img.copy()
    out = out * (1 - mV) + (out * 0.55 + tono([46, 82, 44]) * 0.45) * luzV[..., None] * mV
    out = out * (1 - mT) + (out * 0.7 + tono([150, 140, 96]) * 0.3) * luzT[..., None] * mT
    sueltos = arboles * mT
    out = out * (1 - sueltos) + (tono([52, 84, 46]) * np.clip(luzV, 0.4, 1.4)[..., None]) * sueltos
    out = out * (1 - 0.25 * np.clip(sombra, 0, 1)[..., None] * mT)
    are = (out * 0.35 + tono([228, 212, 170]) * 0.65) * luzP[..., None]
    are = are * (1 - hum * 0.35) + tono([170, 150, 110]) * hum * 0.35
    out = out * (1 - mP) + are * mP
    agu = out * 0.5 + tono([34, 96, 122]) * 0.5
    agu = agu * (0.94 + 0.1 * ola[..., None]) + tono([230, 240, 238]) * espuma * 0.7
    out = out * (1 - mM) + np.clip(agu, 0, 255) * mM

    out = np.ascontiguousarray(out.astype(np.float32))
    lineas(out, ox, oy, 1)
    out = cv2.addWeighted(out, 1.35, cv2.GaussianBlur(out, (0, 0), 2.0), -0.35, 0)

    # margen: fuera de la parte útil se vuelve borroso pronto y se apaga poco a poco
    u = np.arange(n, dtype=np.float32) + ox
    v = np.arange(n, dtype=np.float32) + oy
    fx = np.maximum(0, np.maximum(UTIL[0] - u, u - UTIL[2]))[None, :]
    fy = np.maximum(0, np.maximum(UTIL[1] - v, v - UTIL[3]))[:, None]
    fuera = np.hypot(fx, fy)
    if fuera.max() > 0:
        sv = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
        wb, wo = sv(fuera / (M * 4 * 0.45))[..., None], sv(fuera / (M * 4))[..., None]
        out = out * (1 - wb) + cv2.GaussianBlur(out, (0, 0), 36) * wb
        gris = out.mean(2, keepdims=True)
        out = out + (gris - out) * 0.5 * wo
        out = out * (1 - 0.38 * wo)
    return np.clip(out[PAD:PAD + T, PAD:PAD + T], 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- todas las teselas y la vista general
carpeta = os.path.join(SALIDA, 'entorno')
os.makedirs(carpeta, exist_ok=True)
for viejo in os.listdir(carpeta):
    os.remove(os.path.join(carpeta, viejo))
filas, cols = math.ceil(ALTO / T), math.ceil(ANCHO / T)
VW, VH = round(ANCHO / VISTA), round(ALTO / VISTA)
vista = np.zeros((math.ceil(filas * T / VISTA) + 2, math.ceil(cols * T / VISTA) + 2, 3), np.uint8)
lista, cerca = [], {}
for f in range(filas):
    for c in range(cols):
        tx, ty = c * T, f * T
        t = dibujar(tx, ty)
        lado = round(T / VISTA)
        vista[round(ty / VISTA):round(ty / VISTA) + lado, round(tx / VISTA):round(tx / VISTA) + lado] = cv2.resize(t, (lado, lado), interpolation=cv2.INTER_AREA)
        if tx + T > RX - 20 and tx < RX + RAN + 20 and ty + T > RY - 20 and ty < RY + RAL + 20:
            cerca[(f, c)] = t
        # tapada por la parte opaca de la reserva: no hace falta en la app
        if RX + FUNDIDO <= tx and tx + T <= RX + RAN - FUNDIDO and RY + FUNDIDO <= ty and ty + T <= RY + RAL - FUNDIDO:
            continue
        cv2.imwrite(os.path.join(carpeta, f'{f}-{c}.jpg'), cv2.cvtColor(t, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 74, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
        lista.append((f, c))
    print('fila', f + 1, 'de', filas, flush=True)
Image.fromarray(vista[:VH, :VW]).save(os.path.join(SALIDA, 'entorno.jpg'), quality=82, optimize=True)

with open(os.path.join(AQUI, '..', 'src', 'mapa', 'teselasEntorno.ts'), 'w') as ts:
    ts.write('/** Generado por scripts/mapa-entorno.py. No editar a mano. */\n')
    ts.write(f'export const TESELA_ENTORNO = {T};\n')
    ts.write('export const TESELAS_ENTORNO: { fila: number; col: number; fuente: number }[] = [\n')
    for f, c in lista:
        ts.write(f"  {{ fila: {f}, col: {c}, fuente: require('../../assets/mapa/entorno/{f}-{c}.jpg') }},\n")
    ts.write('];\n')

# ---------------------------------------------------------------- la reserva se funde con los alrededores
fs, cs = [k[0] for k in cerca], [k[1] for k in cerca]
MX, MY = min(cs) * T, min(fs) * T
mosaico = np.zeros(((max(fs) - min(fs) + 1) * T, (max(cs) - min(cs) + 1) * T, 3), np.uint8)
for (f, c), t in cerca.items():
    mosaico[(f - min(fs)) * T:(f - min(fs) + 1) * T, (c - min(cs)) * T:(c - min(cs) + 1) * T] = t
mosaico = Image.fromarray(mosaico)


def fundir(nombre, ux, uy, uw, uh, esc):
    t = Image.open(os.path.join(D, 'reserva', nombre)).convert('RGB')
    tw, th = t.size
    caja = (RX + ux - MX, RY + uy - MY, RX + ux + uw - MX, RY + uy + uh - MY)
    s_ = np.asarray(mosaico.resize((tw, th), Image.BICUBIC, box=caja)).astype(np.float32)
    gy, gx = np.mgrid[0:th, 0:tw]
    u, v = ux + (gx + 0.5) / esc, uy + (gy + 0.5) / esc
    d = np.minimum(np.minimum(u, RAN - u), np.minimum(v, RAL - v))
    a = np.clip(d / FUNDIDO, 0, 1)
    a = (a * a * (3 - 2 * a))[..., None]
    out = np.ascontiguousarray(np.asarray(t).astype(np.float32) * a + s_ * (1 - a))
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(os.path.join(SALIDA, nombre), quality=86, optimize=True)


for nombre in sorted(os.listdir(os.path.join(D, 'reserva'))):
    tt = Image.open(os.path.join(D, 'reserva', nombre))
    if nombre == 'general.jpg':
        fundir(nombre, 0, 0, RAN, RAL, tt.width / RAN)
    else:
        f, c = map(int, nombre[:-4].split('-'))
        fundir(nombre, c * TES_RES, f * TES_RES, tt.width / ESC_RES, tt.height / ESC_RES, ESC_RES)

# la ruta en [longitud, latitud] para que la app la dibuje como vector (nítida a cualquier acercamiento)
ruta = rdp(np.array(RUTA), 0.8)
with open(os.path.join(AQUI, '..', 'src', 'contenido', 'rutaLlegada.json'), 'w') as fr:
    json.dump([[round(v, 7) for v in inv(x + ORIGEN[0], y + ORIGEN[1])] for x, y in ruta], fr)

print(json.dumps({'puntosRuta': len(ruta), 'origen': inv(*ORIGEN), 'ancho': ANCHO, 'alto': ALTO, 'reserva': [RX, RY], 'util': UTIL,
                  'teselas': len(lista), 'arboles': len(ARBOLES)}))
