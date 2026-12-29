"""
Alrededores de la reserva para el mapa sin internet (assets/mapa/entorno.jpg).

Entradas (scripts/datos/entorno/):
  sat14.png   teselas z14 de EOX Sentinel-2 cloudless 2020, columnas 3752-3755, filas 7452-7456
  osm15.png   teselas z15 de OpenStreetMap, columnas 7506-7509, filas 14907-14911
  ruta15.npy  ruta de llegada (fila, columna) en píxeles de osm15.png
  reserva/    las teselas de la reserva tal como las deja mapa-realista.py

Hace tres cosas:
  1. La imagen satelital con los caminos y la ruta amarilla, alineadas con la reserva.
  2. Un margen alrededor que se difumina y se oscurece, para poder moverse más allá del borde.
  3. Las orillas de la imagen de la reserva se funden con la satelital, sin corte.

Imprime los valores que van en src/mapa/geo.ts (ORIGEN) y src/mapa/entorno.ts.
Correr después de mapa-realista.py (si este se vuelve a correr, copiar sus teselas a datos/entorno/reserva).
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from scipy.ndimage import gaussian_filter, gaussian_filter1d

AQUI = os.path.dirname(__file__)
D = os.path.join(AQUI, 'datos', 'entorno')
SALIDA = os.path.join(AQUI, '..', 'assets', 'mapa')
MUNDO = 256 * 2 ** 17
X15, Y15 = 7506 * 256, 14907 * 256          # esquina de osm15.png en píxeles z15
ARRIBA = 120                                 # px z15 de imagen real por encima de osm15.png
M = 160                                      # margen difuminado, px z15
S = 1.5                                      # px de salida por px z15 (1 px = 4/S unidades)
TESELA, ESCALA_RES = 256, 3


def crudo(lon, lat):
    return ((lon + 180) / 360 * MUNDO, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * MUNDO)


def inv(x, y):
    return (x / MUNDO * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / MUNDO)))))


# Rectángulo de salida en px z15 relativos a osm15.png
x0, y0, x1, y1 = -M, -ARRIBA - M, 1024 + M, 1280 + M
W, H = int((x1 - x0) * S), int((y1 - y0) * S)
ORIGEN = ((X15 + x0) * 4, (Y15 + y0) * 4)    # en unidades z17

# --- 1. satélite: esquina de sat14 en px z15 relativos a osm15.png
SX, SY = 3752 * 512 - X15, 7452 * 512 - Y15
sat = Image.open(os.path.join(D, 'sat14.png')).convert('RGB')
sat = sat.resize((int(sat.width * 2 * S), int(sat.height * 2 * S)), Image.LANCZOS)
sat = ImageEnhance.Color(sat).enhance(1.12)
lienzo = np.zeros((H, W, 3), float)
conocido = np.zeros((H, W), bool)
sx, sy = int((SX - x0) * S), int((SY - y0) * S)  # dónde cae la esquina de sat14 en el lienzo
sa = np.asarray(sat).astype(float)
ya, yb, xa, xb = max(0, sy), min(H, sy + sa.shape[0]), max(0, sx), min(W, sx + sa.shape[1])
lienzo[ya:yb, xa:xb] = sa[ya - sy:yb - sy, xa - sx:xb - sx]
conocido[ya:yb, xa:xb] = True
ox = int(-x0 * S)  # esquina de osm15.png en el lienzo

# --- 2. margen: fuera de lo conocido se refleja la imagen; luego todo el borde se difumina
ys, xs = np.nonzero(conocido)
cy0, cy1, cx0, cx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
nucleo = lienzo[cy0:cy1, cx0:cx1]
lienzo = np.pad(nucleo, ((cy0, H - cy1), (cx0, W - cx1), (0, 0)), mode='reflect')
yy, xx = np.mgrid[0:H, 0:W]
# distancia hacia afuera del área útil (la de osm15 más lo de arriba)
ux0, uy0, ux1, uy1 = -x0 * S, (-y0 - ARRIBA) * S, (1024 - x0) * S, (1280 - y0) * S
fuera = np.hypot(np.maximum(0, np.maximum(ux0 - xx, xx - ux1)), np.maximum(0, np.maximum(uy0 - yy, yy - uy1)))
suave = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
wb = suave(fuera / (M * S * 0.45))[..., None]       # se vuelve borroso pronto
wo = suave(fuera / (M * S))[..., None]              # y se apaga poco a poco hasta la orilla
borroso = np.stack([gaussian_filter(lienzo[..., c], 10 * S) for c in range(3)], -1)
lienzo = lienzo * (1 - wb) + borroso * wb
gris = lienzo.mean(2, keepdims=True)
lienzo = lienzo + (gris - lienzo) * 0.5 * wo        # menos color
lienzo = lienzo * (1 - 0.38 * wo)                   # y más oscuro

terreno = Image.fromarray(lienzo.clip(0, 255).astype(np.uint8))
UPP = 4 / S                                              # unidades por px de entorno


# --- caminos como líneas (de caminos15.json, sacado de osm15.png) y la ruta, en unidades del mapa
def a_unidades(xy):
    return [((x - x0) * 4, (y - y0) * 4) for x, y in xy]


def alisar(c, sigma):
    c = np.asarray(c, float)
    if len(c) < 5:
        return c
    r = np.stack([gaussian_filter1d(c[:, 0], sigma, mode='nearest'), gaussian_filter1d(c[:, 1], sigma, mode='nearest')], 1)
    r[0], r[-1] = c[0], c[-1]
    return r


def rdp(c, tol):
    c = np.asarray(c, float)
    if len(c) < 3:
        return c
    a, b = c[0], c[-1]
    ab = b - a
    n = np.hypot(*ab) or 1e-9
    d = np.abs(ab[0] * (c[:, 1] - a[1]) - ab[1] * (c[:, 0] - a[0])) / n
    i = int(d.argmax())
    if d[i] <= tol:
        return np.array([a, b])
    return np.vstack([rdp(c[:i + 1], tol)[:-1], rdp(c[i:], tol)])


cam = json.load(open(os.path.join(D, 'caminos15.json')))
CAMINOS = [a_unidades(rdp(alisar(c, 1.5), 1.1).tolist()) for c in cam['caminos']]  # calles rectas
CARRETERA = [a_unidades(rdp(alisar(c, 2.5), 0.6).tolist()) for c in cam['carretera']]
p = np.load(os.path.join(D, 'ruta15.npy'))
# termina donde sale el camino que baja a la reserva
ex, ey = crudo(-97.5148, 15.9692)
ex, ey = ex / 4 - X15, ey / 4 - Y15
p = p[:np.argmin((p[:, 1] - ex) ** 2 + (p[:, 0] - ey) ** 2) + 1]
r = alisar(p[:, ::-1], 3)
RUTA = a_unidades(r[::3].tolist() + [r[-1].tolist()])
puntos = [(x / UPP, y / UPP) for x, y in RUTA]          # en px de entorno.jpg


def dibujar(fondo, ux, uy, ppu, ss=2):
    """Dibuja caminos, carretera y ruta sobre `fondo` (que empieza en ux, uy y tiene ppu px por unidad)."""
    w, h = fondo.size
    capa = Image.new('RGBA', (w * ss, h * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    f = ppu * ss
    P = lambda ls: [((x - ux) * f, (y - uy) * f) for x, y in ls]
    grosor = lambda u, minimo: max(minimo, round(u * f))
    for ls in CAMINOS:
        d.line(P(ls), fill=(45, 40, 30, 110), width=grosor(7, 2 * ss), joint='curve')
    for ls in CAMINOS:
        d.line(P(ls), fill=(240, 236, 224, 225), width=grosor(4.2, ss), joint='curve')
    for ls in CARRETERA:
        d.line(P(ls), fill=(70, 35, 15, 140), width=grosor(12, 3 * ss), joint='curve')
    for ls in CARRETERA:
        d.line(P(ls), fill=(242, 152, 88, 240), width=grosor(8, 2 * ss), joint='curve')
    d.line(P(RUTA), fill=(40, 30, 10, 235), width=grosor(9, 4 * ss), joint='curve')
    d.line(P(RUTA), fill=(255, 200, 60, 255), width=grosor(5.5, 2 * ss), joint='curve')
    capa = capa.resize((w, h), Image.LANCZOS)
    return Image.alpha_composite(fondo.convert('RGBA'), capa).convert('RGB')


img = dibujar(terreno, 0, 0, 1 / UPP)
img.save(os.path.join(SALIDA, 'entorno.jpg'), quality=82, optimize=True)

# --- 3. la reserva se funde con el satélite en sus orillas
R = crudo(-97.524364, 15.971832)
RX, RY = R[0] - ORIGEN[0], R[1] - ORIGEN[1]              # unidades
AN, AL, FUNDIDO = 2371, 937, 300                         # unidades
base = img.crop((int(RX / UPP) - 2, int(RY / UPP) - 2, int((RX + AN) / UPP) + 120, int((RY + AL) / UPP) + 120))
bx0, by0 = (int(RX / UPP) - 2) * UPP, (int(RY / UPP) - 2) * UPP


def fundir(nombre, ux, uy, uw, uh, esc):
    t = Image.open(os.path.join(D, 'reserva', nombre)).convert('RGB')
    tw, th = t.size
    # el satélite de esa misma zona, a la resolución de la tesela
    caja = ((RX + ux - bx0) / UPP, (RY + uy - by0) / UPP, (RX + ux + uw - bx0) / UPP, (RY + uy + uh - by0) / UPP)
    s = np.asarray(base.resize((tw, th), Image.BICUBIC, box=caja)).astype(float)
    gy, gx = np.mgrid[0:th, 0:tw]
    u, v = ux + (gx + 0.5) / esc, uy + (gy + 0.5) / esc
    d = np.minimum(np.minimum(u, AN - u), np.minimum(v, AL - v))
    a = np.clip(d / FUNDIDO, 0, 1)
    a = (a * a * (3 - 2 * a))[..., None]
    r = np.asarray(t).astype(float) * a + s * (1 - a)
    r = Image.fromarray(r.clip(0, 255).astype(np.uint8))
    # la ruta amarilla sigue sobre la reserva hasta la entrada
    q = [((px * UPP - RX - ux) * esc, (py * UPP - RY - uy) * esc) for px, py in puntos]
    d = ImageDraw.Draw(r)
    d.line(q, fill=(40, 30, 10), width=max(2, round(4.2 * esc)), joint='curve')
    d.line(q, fill=(255, 200, 60), width=max(1, round(2.6 * esc)), joint='curve')
    r.save(os.path.join(SALIDA, nombre), quality=86, optimize=True)


for nombre in sorted(os.listdir(os.path.join(D, 'reserva'))):
    if nombre == 'general.jpg':
        g = Image.open(os.path.join(D, 'reserva', nombre))
        fundir(nombre, 0, 0, AN, AL, g.width / AN)
    else:
        f, c = map(int, nombre[:-4].split('-'))
        t = Image.open(os.path.join(D, 'reserva', nombre))
        fundir(nombre, c * TESELA, f * TESELA, t.width / ESCALA_RES, t.height / ESCALA_RES, ESCALA_RES)

# --- 4. teselas nítidas de los alrededores (solo donde hay caminos), 1 px por unidad
T4, PPU4 = 512, 1
carpeta = os.path.join(SALIDA, 'entorno')
os.makedirs(carpeta, exist_ok=True)
for viejo in os.listdir(carpeta):
    os.remove(os.path.join(carpeta, viejo))
uxa, uya, uxb, uyb = ux0 * UPP, uy0 * UPP, ux1 * UPP, uy1 * UPP
con = set()
for ls in CAMINOS + CARRETERA + [RUTA]:
    for (xa_, ya_), (xb_, yb_) in zip(ls, ls[1:]):
        for t in np.linspace(0, 1, max(2, int(math.hypot(xb_ - xa_, yb_ - ya_) / 50) + 2)):
            x, y = xa_ + (xb_ - xa_) * t, ya_ + (yb_ - ya_) * t
            if uxa <= x <= uxb and uya <= y <= uyb:
                con.add((int(y // T4), int(x // T4)))
lista = []
for f, c in sorted(con):
    tx, ty = c * T4, f * T4
    if RX + 40 <= tx and tx + T4 <= RX + AN - 40 and RY + 40 <= ty and ty + T4 <= RY + AL - 40:
        continue                                          # tapada por la imagen de la reserva
    fondo = terreno.resize((T4 * PPU4, T4 * PPU4), Image.LANCZOS, box=(tx / UPP, ty / UPP, (tx + T4) / UPP, (ty + T4) / UPP))
    fondo = fondo.filter(ImageFilter.UnsharpMask(radius=4, percent=35, threshold=2))
    dibujar(fondo, tx, ty, PPU4).save(os.path.join(carpeta, f'{f}-{c}.jpg'), quality=80, optimize=True)
    lista.append((f, c))
with open(os.path.join(AQUI, '..', 'src', 'mapa', 'teselasEntorno.ts'), 'w') as ts:
    ts.write('/** Generado por scripts/mapa-entorno.py. No editar a mano. */\n')
    ts.write(f'export const TESELA_ENTORNO = {T4};\n')
    ts.write('export const TESELAS_ENTORNO: { fila: number; col: number; fuente: number }[] = [\n')
    for f, c in lista:
        ts.write(f"  {{ fila: {f}, col: {c}, fuente: require('../../assets/mapa/entorno/{f}-{c}.jpg') }},\n")
    ts.write('];\n')
print(len(lista), 'teselas nítidas')

uw, uh = W * UPP, H * UPP
nucleo_u = (ux0 * UPP, uy0 * UPP, ux1 * UPP, uy1 * UPP)
print(json.dumps({'origen': inv(*ORIGEN), 'ancho': uw, 'alto': uh, 'reserva': [RX, RY], 'util': nucleo_u, 'px': [W, H]}))
