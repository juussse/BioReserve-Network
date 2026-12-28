import type { IdSeccion, Textos } from '../idioma/es';

/** Páginas de información: cada una reúne varias secciones. Los textos están en src/idioma, uno por idioma. */
export const PAGINAS: Record<'quienes' | 'comunidad', { secciones: IdSeccion[]; foto: keyof Textos['fotos'] }> = {
  quienes: { secciones: ['mision', 'vision', 'programas'], foto: 'flor' },
  comunidad: { secciones: ['pueblo', 'chacahua'], foto: 'laguna' },
};

/** Consejos que se leen antes de la visita, agrupados por tema. */
export const CONSEJOS: IdSeccion[] = ['fauna-sensible', 'mar', 'senderos', 'aves'];

export const esPagina = (id: unknown): id is keyof typeof PAGINAS => typeof id === 'string' && Object.hasOwn(PAGINAS, id);
