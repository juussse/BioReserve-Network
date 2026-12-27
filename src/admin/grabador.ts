import { distancia, type Punto } from '../mapa/geo';

/** Lectura del GPS. `t` en milisegundos. */
export type Lectura = { punto: Punto; precision: number; t: number };
export type Trazo = { tramos: Punto[][]; metros: number; ultima: Lectura | null; abrir: boolean };

export const TRAZO_VACIO: Trazo = { tramos: [], metros: 0, ultima: null, abrir: true };
export const PRECISION_MAXIMA = 25;
const PASO_MINIMO = 3;
const VELOCIDAD_MAXIMA = 8;
const HUECO_MS = 60000;
const HUECO_M = 40;

/** Agrega una lectura si aporta: ignora señal débil, temblor en reposo y saltos imposibles. */
export function agregar(z: Trazo, l: Lectura): Trazo {
  if (l.precision > PRECISION_MAXIMA) return z;
  if (z.abrir || !z.ultima) return { ...z, tramos: [...z.tramos, [l.punto]], ultima: l, abrir: false };
  const d = distancia(z.ultima.punto, l.punto);
  const s = (l.t - z.ultima.t) / 1000;
  if (d < PASO_MINIMO) return z;
  // El teléfono estuvo dormido: no se inventa el camino entre los dos puntos.
  if (s * 1000 > HUECO_MS && d > HUECO_M) return { ...z, tramos: [...z.tramos, [l.punto]], ultima: l };
  if (s <= 0 || d / s > VELOCIDAD_MAXIMA) return z;
  const tramos = [...z.tramos.slice(0, -1), [...z.tramos.at(-1)!, l.punto]];
  return { ...z, tramos, metros: z.metros + d, ultima: l };
}
