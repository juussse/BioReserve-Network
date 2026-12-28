import datos from '../contenido/lugares.json';
import { deGeoJson } from './lugares';

/** Puntos que ve todo el público. Se cambian reemplazando lugares.json. */
export const PUBLICADOS = deGeoJson(datos);
