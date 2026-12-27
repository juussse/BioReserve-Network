/** Cálculos de posición. Las coordenadas van como [longitud, latitud], igual que en GeoJSON. */
export type Punto = [number, number];
export type XY = { x: number; y: number };

const RAD = Math.PI / 180;
const RADIO_TIERRA = 6371008.8;
/** Tamaño del mundo en unidades del mapa; una unidad mide 1.15 m en la reserva. */
const MUNDO = 256 * 2 ** 17;

const crudo = ([lon, lat]: Punto): XY => ({
  x: ((lon + 180) / 360) * MUNDO,
  y: ((1 - Math.asinh(Math.tan(lat * RAD)) / Math.PI) / 2) * MUNDO,
});

const ORIGEN = crudo([-97.524364, 15.971832]);

/** Proyección Web Mercator con origen en la esquina noroeste del mapa base. */
export function proyectar(p: Punto): XY {
  const { x, y } = crudo(p);
  return { x: x - ORIGEN.x, y: y - ORIGEN.y };
}

export const UNIDADES_POR_METRO = MUNDO / (2 * Math.PI * 6378137 * Math.cos(15.967 * RAD));

export function distancia(a: Punto, b: Punto): number {
  const dLat = (b[1] - a[1]) * RAD;
  const dLon = (b[0] - a[0]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const largo = (tramos: Punto[][]) =>
  tramos.reduce((total, t) => total + t.reduce((s, p, i) => (i ? s + distancia(t[i - 1], p) : 0), 0), 0);

export function camino(puntos: Punto[], cerrar = false): string {
  return puntos.map((p, i) => { const { x, y } = proyectar(p); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('') + (cerrar ? 'Z' : '');
}

/** Quita puntos que se desvían menos de `tolerancia` metros de la línea (Douglas-Peucker). */
export function simplificar(puntos: Punto[], tolerancia = 2): Punto[] {
  if (puntos.length < 3) return puntos;
  const xy = puntos.map(proyectar);
  const tope = tolerancia * UNIDADES_POR_METRO;
  const queda = new Set([0, puntos.length - 1]);
  const pila: [number, number][] = [[0, puntos.length - 1]];
  while (pila.length) {
    const [i, j] = pila.pop()!;
    const a = xy[i], dx = xy[j].x - a.x, dy = xy[j].y - a.y, l2 = dx * dx + dy * dy;
    let peor = 0, k = -1;
    for (let n = i + 1; n < j; n++) {
      const t = l2 ? Math.max(0, Math.min(1, ((xy[n].x - a.x) * dx + (xy[n].y - a.y) * dy) / l2)) : 0;
      const d = Math.hypot(xy[n].x - a.x - t * dx, xy[n].y - a.y - t * dy);
      if (d > peor) { peor = d; k = n; }
    }
    if (peor > tope) { queda.add(k); pila.push([i, k], [k, j]); }
  }
  return puntos.filter((_, i) => queda.has(i));
}

export function textoDistancia(m: number): string {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

export function textoTiempo(s: number): string {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
