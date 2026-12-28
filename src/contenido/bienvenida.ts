import type { Icono } from '../componentes/ui';
import type { IdApartado } from '../idioma/es';

/** Número de cabaña más alto que acepta el lector. Ajústalo a las que tiene la reserva. */
export const CABANA_MAXIMA = 50;

/** Apartados de la bienvenida que abre el QR de cada cabaña. Los textos están en src/idioma. */
export const APARTADOS: { id: IdApartado; icono: Icono }[] = [
  { id: 'estancia', icono: 'home-outline' },
  { id: 'seguridad', icono: 'shield-checkmark-outline' },
];
