/**
 * Foto del dron (30 dic 2026) alineada con los senderos y puntos grabados con GPS (error de 1 a 3 m).
 * La genera scripts/foto-dron.py: corrige el giro y la escala, iguala el color al mapa y difumina la orilla.
 * Va encima de la imagen de la reserva, en unidades del mapa (ver geo.ts).
 */
export const FOTO_DRON = { fuente: require('../../assets/mapa/foto-dron.webp'), x: 3059, y: 5594, ancho: 111, alto: 138 };
