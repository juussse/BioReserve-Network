import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Lugar } from '../mapa/lugares';

const CLAVE = 'registro:lugares:v1';

export async function cargarLugares(): Promise<Lugar[]> {
  try {
    const x = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? '[]');
    return Array.isArray(x) ? x : [];
  } catch {
    return [];
  }
}
export const guardarLugares = (l: Lugar[]) => AsyncStorage.setItem(CLAVE, JSON.stringify(l));
