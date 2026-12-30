import { distancia, type Punto } from '../mapa/geo';
import { buscarEspecie, type IdEspecie } from './catalogo';

/**
 * `especie` es null cuando la persona guardó una foto sin saber qué es. `punto` y `precision` son la
 * posición del GPS al registrarlo (si había permiso y señal); sirven para saber dónde y en qué época
 * del año aparece cada especie.
 */
export type Avistamiento = {
  id: string; especie: IdEspecie | null; fecha: string;
  /** Nombre del archivo en el teléfono. */ foto?: string;
  /** [longitud, latitud] */ punto?: Punto;
  /** Metros. */ precision?: number;
};

const esPunto = (p: unknown): p is Punto => Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;

/** Lee lo guardado sin confiar en su forma. */
export function interpretarAvistamientos(texto: string | null): Avistamiento[] {
  try {
    const lista: unknown = JSON.parse(texto ?? '[]');
    if (!Array.isArray(lista)) return [];
    return lista.flatMap((x) => {
      if (typeof x?.id !== 'string' || Number.isNaN(Date.parse(x.fecha))) return [];
      return [{
        id: x.id, especie: buscarEspecie(x.especie)?.id ?? null, fecha: x.fecha,
        ...(typeof x.foto === 'string' ? { foto: x.foto } : {}),
        ...(esPunto(x.punto) ? { punto: x.punto as Punto } : {}),
        ...(esPunto(x.punto) && Number.isFinite(x.precision) ? { precision: x.precision as number } : {}),
      }];
    });
  } catch {
    return [];
  }
}

/** Avistamientos de una especie, del más reciente al más antiguo. */
export const deEspecie = (lista: Avistamiento[], especie: IdEspecie | null) =>
  lista.filter((a) => a.especie === especie).sort((a, b) => b.fecha.localeCompare(a.fecha));

export const especiesVistas = (lista: Avistamiento[]) => new Set(lista.flatMap((a) => (a.especie ? [a.especie] : []))).size;

/** Centro de la reserva, para decir si un avistamiento fue en ella. */
export const PUNTO_RESERVA: Punto = [-97.51, 15.967];
/** Metros desde el centro de la reserva, o null si el avistamiento no tiene lugar. */
export const distanciaALaReserva = (a: Avistamiento) => (a.punto ? distancia(a.punto, PUNTO_RESERVA) : null);

/**
 * Tabla para juntar los avistamientos de todos: una fila por avistamiento, sin fotos ni datos de la persona.
 * El mes y la semana del año van aparte para ver fácil en qué épocas aparece cada especie.
 */
export function aCsv(lista: Avistamiento[], cientifico: (id: IdEspecie) => string | undefined): string {
  const filas = [['fecha', 'mes', 'semana_del_anio', 'especie', 'nombre_cientifico', 'latitud', 'longitud', 'precision_m', 'con_foto']];
  for (const a of [...lista].sort((x, y) => x.fecha.localeCompare(y.fecha))) {
    const f = new Date(a.fecha);
    const inicio = Date.UTC(f.getUTCFullYear(), 0, 1);
    const semana = Math.floor((f.getTime() - inicio) / (7 * 86400000)) + 1;
    filas.push([
      a.fecha, String(f.getUTCMonth() + 1), String(semana), a.especie ?? 'sin_identificar', (a.especie && cientifico(a.especie)) || '',
      a.punto ? String(a.punto[1]) : '', a.punto ? String(a.punto[0]) : '', a.precision != null ? String(a.precision) : '', a.foto ? 'si' : 'no',
    ]);
  }
  return filas.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n') + '\n';
}
