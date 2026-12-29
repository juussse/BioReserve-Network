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

/** Esquina noroeste de los alrededores con su margen (entorno.ts). Lo da scripts/mapa-entorno.py. */
const ORIGEN = crudo([-97.54348754882812, 16.02568565580905]);

/** Proyección Web Mercator con origen en la esquina noroeste del mapa completo. */
export function proyectar(p: Punto): XY {
  const { x, y } = crudo(p);
  return { x: x - ORIGEN.x, y: y - ORIGEN.y };
}

/** Lo contrario de `proyectar`: de unidades del mapa a [longitud, latitud]. */
export function desproyectar({ x, y }: XY): Punto {
  const X = x + ORIGEN.x, Y = y + ORIGEN.y;
  return [(X / MUNDO) * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - (2 * Y) / MUNDO))) / RAD];
}

export const UNIDADES_POR_METRO = MUNDO / (2 * Math.PI * 6378137 * Math.cos(15.967 * RAD));

export function distancia(a: Punto, b: Punto): number {
  const dLat = (b[1] - a[1]) * RAD;
  const dLon = (b[0] - a[0]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function camino(puntos: Punto[], cerrar = false): string {
  return puntos.map((p, i) => { const { x, y } = proyectar(p); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('') + (cerrar ? 'Z' : '');
}

export function textoDistancia(m: number): string {
  // Espacio que no se corta: el número y la unidad quedan siempre en la misma línea.
  return m < 1000 ? `${Math.round(m)}\u00A0m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)}\u00A0km`;
}
