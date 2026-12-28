import type { IdSeccion, Textos } from '../idioma/es';

/**
 * Orden, íconos y fotos de la información. Los textos están en src/idioma, uno por idioma.
 * `pendiente` marca ahí lo que la reserva debe confirmar; al completarlo, borra esa línea en todos los idiomas.
 */
export type Seccion = {
  id: IdSeccion;
  icono: 'leaf' | 'eye' | 'hammer' | 'home' | 'water' | 'paw' | 'boat' | 'flame' | 'call' | 'man' | 'walk' | 'binoculars';
  foto?: keyof Textos['fotos'];
  url?: string;
};

export const GRUPOS: { id: keyof Textos['grupos']; secciones: Seccion[] }[] = [
  { id: 'quienes', secciones: [{ id: 'mision', icono: 'leaf', foto: 'flor' }, { id: 'vision', icono: 'eye', foto: 'aguila' }, { id: 'programas', icono: 'hammer' }] },
  { id: 'comunidad', secciones: [{ id: 'pueblo', icono: 'home' }, { id: 'chacahua', icono: 'water', foto: 'laguna' }] },
  {
    id: 'seguridad',
    secciones: [{ id: 'emergencia', icono: 'call', url: 'tel:911' }, { id: 'fauna-sensible', icono: 'paw', foto: 'coaties' }, { id: 'mar', icono: 'boat' }, { id: 'no-fumar', icono: 'flame' }],
  },
  { id: 'visita', secciones: [{ id: 'senderos', icono: 'walk' }, { id: 'aves', icono: 'binoculars', foto: 'jacana' }, { id: 'banos', icono: 'man' }] },
];

export const buscarSeccion = (id: string) => GRUPOS.flatMap((g) => g.secciones).find((s) => s.id === id);
