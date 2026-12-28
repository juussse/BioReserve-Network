/**
 * Punto de conexión del modelo propio. Debe correr dentro del teléfono, porque la reserva no siempre tiene internet.
 * Mientras IDENTIFICADOR sea null, la cámara toma la foto y avisa que el reconocimiento aún no está disponible.
 */
export type Candidato = { nombreComun: string; nombreCientifico: string; /** De 0 a 1. */ confianza: number };

/** Recibe la ruta local de la foto. Devuelve los candidatos de mayor a menor confianza; vacío si no reconoce nada. */
export type Identificador = (foto: string) => Promise<Candidato[]>;

export const IDENTIFICADOR: Identificador | null = null;
