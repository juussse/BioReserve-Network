import BASE from '../contenido/mapaBase.json';
import DATOS from '../contenido/senderos.json';
import type { Punto } from './geo';

/**
 * Senderos publicados: la versión final de cada uno, ya combinada de varias grabaciones con
 * scripts/fusionar-senderos.py. Se dibujan punteados en el mapa de todos.
 */
export type SenderoPublicado = { id: string; nombre: string; metros: number; puntos: Punto[] };

type Linea = { geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> };
const esPunto = (p: unknown): p is Punto => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]);

export const SENDEROS: SenderoPublicado[] = ((DATOS as { features?: Linea[] }).features ?? []).flatMap((f, i) => {
  const c = f.geometry?.type === 'LineString' && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates.filter(esPunto) : [];
  if (c.length < 2) return [];
  const p = f.properties ?? {};
  return [{ id: typeof p.id === 'string' ? p.id : `s${i}`, nombre: typeof p.nombre === 'string' ? p.nombre : 'Sendero', metros: Number(p.metros) || 0, puntos: c }];
});

/** Líneas por donde la gente camina: senderos publicados y caminos del mapa base. Sirven para corregir el GPS. */
export const LINEAS_CAMINABLES: Punto[][] = [
  ...SENDEROS.map((s) => s.puntos),
  ...BASE.caminos.map((c) => c.puntos.filter(esPunto)),
];
