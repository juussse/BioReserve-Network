import { CABANA_MAXIMA } from '../contenido/bienvenida';

/**
 * Código impreso en cada cabaña. Lleva el enlace de la app, así que también la abre
 * desde la cámara normal del teléfono si está instalada: cerrohermoso://cabana/3
 */
export const enlaceCabana = (numero: number) => `cerrohermoso://cabana/${numero}`;

export function validarCabana(texto: string | undefined): number | null {
  if (!texto || !/^\d{1,3}$/.test(texto)) return null;
  const n = Number(texto);
  return n >= 1 && n <= CABANA_MAXIMA ? n : null;
}

/** Devuelve el número de cabaña, o null si el código no es de la reserva. */
export function leerCabana(texto: string): number | null {
  const t = texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return validarCabana(t.match(/^(?:cerrohermoso:\/{2,3})?cabana[\s/:#-]*(\d{1,3})\/?$/)?.[1]);
}
