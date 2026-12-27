import datos from '../contenido/recorridos.json';
import { deGeoJson } from './recorridos';

/** Rutas y lugares que ve todo el público. Se cambian reemplazando recorridos.json. */
export const PUBLICADOS = deGeoJson(datos);
