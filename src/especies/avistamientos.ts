import { buscarEspecie, type IdEspecie } from './catalogo';

/** `especie` es null cuando la persona guardó una foto sin saber qué es. */
export type Avistamiento = { id: string; especie: IdEspecie | null; fecha: string; /** Nombre del archivo en el teléfono. */ foto?: string };

/** Lee lo guardado sin confiar en su forma. */
export function interpretarAvistamientos(texto: string | null): Avistamiento[] {
  try {
    const lista: unknown = JSON.parse(texto ?? '[]');
    if (!Array.isArray(lista)) return [];
    return lista.flatMap((x) => {
      if (typeof x?.id !== 'string' || Number.isNaN(Date.parse(x.fecha))) return [];
      return [{ id: x.id, especie: buscarEspecie(x.especie)?.id ?? null, fecha: x.fecha, ...(typeof x.foto === 'string' ? { foto: x.foto } : {}) }];
    });
  } catch {
    return [];
  }
}

/** Avistamientos de una especie, del más reciente al más antiguo. */
export const deEspecie = (lista: Avistamiento[], especie: IdEspecie | null) =>
  lista.filter((a) => a.especie === especie).sort((a, b) => b.fecha.localeCompare(a.fecha));

export const especiesVistas = (lista: Avistamiento[]) => new Set(lista.flatMap((a) => (a.especie ? [a.especie] : []))).size;
