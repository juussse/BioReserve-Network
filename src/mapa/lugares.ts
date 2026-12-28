import type { Icono } from '../componentes/ui';
import { buscarEspecie, type IdEspecie } from '../especies/catalogo';
import type { Punto } from './geo';

export const TIPOS_LUGAR = {
  fauna: 'Fauna', recepcion: 'Recepción', cabanas: 'Cabañas', banos: 'Baños', vivero: 'Vivero', agua: 'Agua', mirador: 'Mirador', entrada: 'Entrada', peligro: 'Peligro', otro: 'Otro',
} as const;
export type TipoLugar = keyof typeof TIPOS_LUGAR;
export const ICONOS_LUGAR: Record<TipoLugar, Icono> = {
  fauna: 'paw-outline', recepcion: 'information-circle-outline', cabanas: 'bed-outline', banos: 'man-outline', vivero: 'leaf-outline', agua: 'water-outline',
  mirador: 'eye-outline', entrada: 'enter-outline', peligro: 'warning-outline', otro: 'location-outline',
};

export type Lugar = {
  id: string; nombre: string; tipo: TipoLugar; notas: string; punto: Punto;
  /** Solo en puntos de fauna: enlaza con la ficha. */
  especie?: IdEspecie;
  precision?: number; fecha?: string;
};

const r6 = ([lon, lat]: Punto): Punto => [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6];

/** GeoJSON: se abre también en Google Earth, QGIS y geojson.io. */
export function aGeoJson(lugares: Lugar[]): string {
  const features = lugares.map(({ punto, ...p }) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: r6(punto) }, properties: p }));
  return JSON.stringify({ type: 'FeatureCollection', features }, null, 1);
}

type Feature = { geometry?: { type?: string; coordinates?: unknown } | null; properties?: Record<string, unknown> | null };
const esPunto = (p: unknown): p is Punto =>
  Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;
const texto = (v: unknown, otro = '') => (typeof v === 'string' ? v : otro);

export function deGeoJson(datos: unknown): Lugar[] {
  const lista = (datos as { features?: Feature[] } | null)?.features ?? [];
  return lista.flatMap(({ geometry: g, properties }, i) => {
    if (g?.type !== 'Point' || !esPunto(g.coordinates)) return [];
    const p = properties ?? {};
    const tipo = texto(p.tipo);
    const especie = buscarEspecie(p.especie)?.id;
    return [{ id: texto(p.id, `f${i}`), nombre: texto(p.nombre, 'Sin nombre'), notas: texto(p.notas), tipo: Object.hasOwn(TIPOS_LUGAR, tipo) ? (tipo as TipoLugar) : 'otro', punto: g.coordinates, ...(especie ? { especie } : {}) }];
  });
}
