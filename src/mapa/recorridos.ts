import type { Punto } from './geo';

export const DIFICULTADES = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' } as const;
export const TIPOS_LUGAR = {
  entrada: 'Entrada', mirador: 'Mirador', banos: 'Baños', agua: 'Agua', descanso: 'Descanso', peligro: 'Peligro', otro: 'Otro',
} as const;

export type Dificultad = keyof typeof DIFICULTADES;
export type TipoLugar = keyof typeof TIPOS_LUGAR;

/** Quién lo grabó. Se queda en el teléfono: no se exporta, porque el archivo se publica. */
export type Autor = { id: string; nombre: string };

export type Ruta = {
  id: string; nombre: string; dificultad: Dificultad; notas: string;
  /** Cada pausa abre un tramo nuevo, para no unir con una línea recta lo que no se caminó. */
  tramos: Punto[][];
  metros: number; segundos: number; fecha: string;
  autor?: Autor;
};
export type Lugar = { id: string; nombre: string; tipo: TipoLugar; notas: string; punto: Punto; precision?: number; fecha?: string; autor?: Autor };
export type Recorridos = { rutas: Ruta[]; lugares: Lugar[] };

const r6 = ([lon, lat]: Punto): Punto => [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6];

/** GeoJSON: se abre también en Google Earth, QGIS y geojson.io. */
export function aGeoJson({ rutas, lugares }: Recorridos): string {
  const features = [
    ...rutas.map(({ tramos, autor: _, ...p }) => ({
      type: 'Feature', geometry: { type: 'MultiLineString', coordinates: tramos.map((t) => t.map(r6)) }, properties: { clase: 'ruta', ...p },
    })),
    ...lugares.map(({ punto, autor: _, ...p }) => ({
      type: 'Feature', geometry: { type: 'Point', coordinates: r6(punto) }, properties: { clase: 'lugar', ...p },
    })),
  ];
  return JSON.stringify({ type: 'FeatureCollection', features }, null, 1);
}

type Feature = { geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> | null };

const esPunto = (p: unknown): p is Punto =>
  Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;
const texto = (v: unknown, otro = '') => (typeof v === 'string' ? v : otro);
const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

export function deGeoJson(datos: unknown): Recorridos {
  const lista = (datos as { features?: Feature[] })?.features ?? [];
  const r: Recorridos = { rutas: [], lugares: [] };
  lista.forEach(({ geometry: g, properties }, i) => {
    const p = properties ?? {};
    const base = { id: texto(p.id, `f${i}`), nombre: texto(p.nombre, 'Sin nombre'), notas: texto(p.notas) };
    if (g?.type === 'MultiLineString' && Array.isArray(g.coordinates)) {
      const tramos = g.coordinates.map((t) => (Array.isArray(t) ? t.filter(esPunto) : [])).filter((t) => t.length > 1);
      if (!tramos.length) return;
      const d = texto(p.dificultad) as Dificultad;
      r.rutas.push({ ...base, dificultad: d in DIFICULTADES ? d : 'facil', tramos, metros: numero(p.metros), segundos: numero(p.segundos), fecha: texto(p.fecha) });
    } else if (g?.type === 'Point' && esPunto(g.coordinates)) {
      const t = texto(p.tipo) as TipoLugar;
      r.lugares.push({ ...base, tipo: t in TIPOS_LUGAR ? t : 'otro', punto: g.coordinates });
    }
  });
  return r;
}
