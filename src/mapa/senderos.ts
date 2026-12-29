import { distancia, type Punto } from './geo';
import { aGeoJson, type Lugar } from './lugares';

/** Sendero grabado caminando. Se guarda en bruto: el suavizado se hace después, al publicarlo. */
export type Sendero = { id: string; nombre: string; puntos: Punto[]; precisiones: number[]; fecha: string };

/** Largo en metros sumando cada tramo. */
export const largo = (puntos: Punto[]) => puntos.reduce((s, p, i) => (i ? s + distancia(puntos[i - 1], p) : 0), 0);

const r6 = ([lon, lat]: Punto): Punto => [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6];

/** Un solo GeoJSON con los puntos y los senderos (como líneas). */
export function aGeoJsonTodo(lugares: Lugar[], senderos: Sendero[]): string {
  const base = JSON.parse(aGeoJson(lugares)) as { type: string; features: unknown[] };
  for (const { puntos, ...p } of senderos.filter((s) => s.puntos.length > 1)) {
    base.features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: puntos.map(r6) }, properties: { tipo: 'sendero', ...p, metros: Math.round(largo(puntos)) } });
  }
  return JSON.stringify(base, null, 1);
}

/** Lee un sendero guardado; descarta lo que no tenga forma de sendero. */
export function normalizarSendero(x: unknown): Sendero | null {
  const s = x as Partial<Sendero> | null;
  if (!s || typeof s.id !== 'string' || !Array.isArray(s.puntos)) return null;
  const puntos = s.puntos.filter((p): p is Punto => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const precisiones = Array.isArray(s.precisiones) && s.precisiones.length === puntos.length ? s.precisiones.map(Number) : puntos.map(() => 0);
  return { id: s.id, nombre: typeof s.nombre === 'string' ? s.nombre : 'Sendero', puntos, precisiones, fecha: typeof s.fecha === 'string' ? s.fecha : '' };
}
