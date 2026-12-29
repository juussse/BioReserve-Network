import type { Icono } from '../componentes/ui';
import { buscarEspecie, type IdEspecie } from '../especies/catalogo';
import type { Punto } from './geo';

/**
 * Cuatro tipos de punto:
 * - flora e interes: puntos chicos. De lejos solo dicen qué son; de cerca muestran la información.
 * - zona: cuadros con ícono (o el logo en la entrada). Dicen qué son al tocarlos.
 * - riesgo: no se dibujan como puntos sino como un degradado; varios puntos cercanos forman una franja.
 */
export const TIPOS_LUGAR = { flora: 'Planta', interes: 'Punto de interés', zona: 'Zona de la reserva', riesgo: 'Zona de riesgo' } as const;
export type TipoLugar = keyof typeof TIPOS_LUGAR;

export const CLASES_ZONA = {
  entrada: 'Entrada', cabanas: 'Cabañas', banos: 'Baños y regaderas', estacionamiento: 'Estacionamiento', recepcion: 'Recepción',
  vivero: 'Vivero', agua: 'Agua potable', mirador: 'Mirador', otro: 'Otra zona',
} as const;
export type ClaseZona = keyof typeof CLASES_ZONA;

/** La entrada lleva el logo de la reserva en vez de ícono. */
export const ICONOS_ZONA: Record<ClaseZona, Icono> = {
  entrada: 'enter-outline', cabanas: 'bed-outline', banos: 'man-outline', estacionamiento: 'car-outline', recepcion: 'information-circle-outline',
  vivero: 'leaf-outline', agua: 'water-outline', mirador: 'eye-outline', otro: 'location-outline',
};
export const ICONOS_TIPO: Record<TipoLugar, Icono> = { flora: 'flower-outline', interes: 'star-outline', zona: 'square-outline', riesgo: 'warning-outline' };
export const iconoLugar = (l: Lugar): Icono => (l.tipo === 'zona' ? ICONOS_ZONA[l.clase ?? 'otro'] : ICONOS_TIPO[l.tipo]);

/**
 * ID corto de las plantas y los puntos de interés, para asignarles su foto (FL-… o PI-…).
 * Sale del id interno, así que siempre es el mismo para el mismo punto.
 */
export function codigoDe(l: Pick<Lugar, 'id' | 'tipo'>): string | undefined {
  if (l.tipo !== 'flora' && l.tipo !== 'interes') return undefined;
  // FNV-1a con mezcla final: ids parecidos dan ID muy distintos.
  let h = 2166136261;
  for (const c of l.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13;
  h >>>= 0;
  return `${l.tipo === 'flora' ? 'FL' : 'PI'}-${(h % 36 ** 4).toString(36).toUpperCase().padStart(4, '0')}`;
}

/** A esta distancia o menos, los puntos chicos muestran su información. */
export const CERCA_METROS = 40;

export type Lugar = {
  id: string; nombre: string; tipo: TipoLugar; notas: string; punto: Punto;
  /** Solo en zonas. */
  clase?: ClaseZona;
  /** Opcional en puntos de interés: enlaza con la ficha de la especie. */
  especie?: IdEspecie;
  precision?: number; fecha?: string;
  /** Se acomodó a mano arrastrándolo en el mapa: la precisión del GPS ya no aplica. */
  ajustado?: boolean;
};

const r6 = ([lon, lat]: Punto): Punto => [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6];

/** GeoJSON: se abre también en Google Earth, QGIS y geojson.io. */
export function aGeoJson(lugares: Lugar[]): string {
  const features = lugares.map(({ punto, ...p }) => {
    const codigo = codigoDe(p);
    return { type: 'Feature', geometry: { type: 'Point', coordinates: r6(punto) }, properties: codigo ? { codigo, ...p } : p };
  });
  return JSON.stringify({ type: 'FeatureCollection', features }, null, 1);
}

type Feature = { geometry?: { type?: string; coordinates?: unknown } | null; properties?: Record<string, unknown> | null };
const esPunto = (p: unknown): p is Punto =>
  Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;
const texto = (v: unknown, otro = '') => (typeof v === 'string' ? v : otro);
const es = <T extends object>(o: T, k: string): k is Extract<keyof T, string> => Object.hasOwn(o, k);

/** Lee tipo y clase, y convierte los tipos de versiones anteriores (fauna, baños, peligro…). */
function tipoYClase(tipo: string, clase: string): { tipo: TipoLugar; clase?: ClaseZona } {
  if (tipo === 'zona') return { tipo, clase: es(CLASES_ZONA, clase) ? clase : 'otro' };
  if (es(TIPOS_LUGAR, tipo)) return { tipo };
  if (tipo === 'fauna') return { tipo: 'interes' };
  if (tipo === 'peligro') return { tipo: 'riesgo' };
  return { tipo: 'zona', clase: es(CLASES_ZONA, tipo) ? tipo : 'otro' };
}

/** Convierte un objeto guardado o importado en un lugar válido, o null si no lo es. */
export function normalizar(p: Record<string, unknown>, punto: unknown, i = 0): Lugar | null {
  if (!esPunto(punto)) return null;
  const especie = buscarEspecie(p.especie)?.id;
  const { tipo, clase } = tipoYClase(texto(p.tipo), texto(p.clase));
  return {
    id: texto(p.id, `f${i}`), nombre: texto(p.nombre, 'Sin nombre'), notas: texto(p.notas), tipo, punto,
    ...(clase ? { clase } : {}), ...(especie ? { especie } : {}),
    ...(typeof p.precision === 'number' ? { precision: p.precision } : {}), ...(typeof p.fecha === 'string' ? { fecha: p.fecha } : {}), ...(p.ajustado === true ? { ajustado: true } : {}),
  };
}

export function deGeoJson(datos: unknown): Lugar[] {
  const lista = (datos as { features?: Feature[] } | null)?.features ?? [];
  return lista.flatMap(({ geometry: g, properties }, i) => {
    if (g?.type !== 'Point') return [];
    const l = normalizar(properties ?? {}, g.coordinates, i);
    return l ? [l] : [];
  });
}
