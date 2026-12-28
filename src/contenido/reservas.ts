import type { FOTOS } from './fotos';

/** Reservas que se pueden elegir al abrir la app. Los nombres propios no se traducen. */
export const RESERVAS: { id: string; nombre: string; lugar: string; foto: keyof typeof FOTOS }[] = [
  { id: 'cerro-hermoso', nombre: 'Cerro Hermoso', lugar: 'Oaxaca, México', foto: 'laguna' },
];
