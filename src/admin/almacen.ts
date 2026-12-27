import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Recorridos } from '../mapa/recorridos';
import type { Trazo } from './grabador';

const DATOS = 'admin:recorridos:v1';
const CURSO = 'admin:enCurso:v1';

export type EnCurso = { trazo: Trazo; segundos: number; fecha: string };

async function leer<T>(clave: string, otro: T): Promise<T> {
  try {
    return JSON.parse((await AsyncStorage.getItem(clave)) ?? 'null') ?? otro;
  } catch {
    return otro;
  }
}

export const cargarRecorridos = () => leer<Recorridos>(DATOS, { rutas: [], lugares: [] });
export const guardarRecorridos = (r: Recorridos) => AsyncStorage.setItem(DATOS, JSON.stringify(r));
export const cargarCurso = () => leer<EnCurso | null>(CURSO, null);
export const guardarCurso = (c: EnCurso) => AsyncStorage.setItem(CURSO, JSON.stringify(c));
export const borrarCurso = () => AsyncStorage.removeItem(CURSO);
export const borrarTodo = async () => { await AsyncStorage.multiRemove([DATOS, CURSO]); };
