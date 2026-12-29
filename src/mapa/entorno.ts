import { proyectar, type Punto } from './geo';

/**
 * Los alrededores de la reserva, desde la carretera federal 200 (crucero de El Zapotalito) hasta la
 * costa: imagen satelital Sentinel-2 (EOX, 2020) con los caminos de OpenStreetMap y la ruta de
 * llegada marcada en amarillo. Va dentro de la app para que se pueda llegar sin internet.
 *
 * Generado con scripts/mapa-entorno.py, que también funde las orillas de la reserva con esta imagen.
 * Unidades del mapa (ver geo.ts): el origen es la esquina noroeste de esta imagen. La imagen
 * detallada de la reserva (teselas.ts) va encima, desplazada a RESERVA.
 */
export const ENTORNO = require('../../assets/mapa/entorno.jpg');
export const ANCHO_TOTAL = 5376;
export const ALTO_TOTAL = 6880;
/** Dónde empieza la imagen detallada de la reserva dentro del mapa completo. */
export const RESERVA = { x: 1782.44, y: 5221.78 };
/** La parte con imagen nítida; alrededor hay un margen que se difumina para poder moverse. */
const UTIL = { x0: 640, y0: 640, x1: 4736, y1: 6240 };

/** Si un punto cae en la parte nítida del mapa (alrededores incluidos). */
export function enMapa(p: Punto): boolean {
  const { x, y } = proyectar(p);
  return x >= UTIL.x0 && y >= UTIL.y0 && x <= UTIL.x1 && y <= UTIL.y1;
}

/** Rótulos de los alrededores. */
export const ROTULOS = {
  cruce: proyectar([-97.5188867, 16.005924]),
  pinotepa: proyectar([-97.522459, 16.006711]),
  puerto: proyectar([-97.509155, 16.006917]),
  pueblo: proyectar([-97.534046, 15.972882]),
};
