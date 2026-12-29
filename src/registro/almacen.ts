import AsyncStorage from '@react-native-async-storage/async-storage';

import { type Lugar, normalizar } from '../mapa/lugares';

const CLAVE = 'registro:lugares:v1';

export async function cargarLugares(): Promise<Lugar[]> {
  try {
    const x = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? '[]');
    // Los puntos de versiones anteriores se convierten a los tipos actuales.
    return Array.isArray(x) ? x.flatMap((l) => { const n = l && typeof l === 'object' ? normalizar(l, l.punto) : null; return n ? [n] : []; }) : [];
  } catch {
    return [];
  }
}
export const guardarLugares = (l: Lugar[]) => AsyncStorage.setItem(CLAVE, JSON.stringify(l));
