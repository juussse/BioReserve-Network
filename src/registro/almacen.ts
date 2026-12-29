import AsyncStorage from '@react-native-async-storage/async-storage';

import { type Lugar, normalizar } from '../mapa/lugares';
import { normalizarSendero, type Sendero } from '../mapa/senderos';

const CLAVE = 'registro:lugares:v1';
const SENDEROS = 'registro:senderos:v1';
/** Sendero que se está grabando: se guarda con cada punto por si la app se cierra. */
const BORRADOR = 'registro:sendero-en-curso:v1';

async function leer(clave: string): Promise<unknown[]> {
  try {
    const x = JSON.parse((await AsyncStorage.getItem(clave)) ?? '[]');
    return Array.isArray(x) ? x : [];
  } catch {
    return [];
  }
}

export async function cargarLugares(): Promise<Lugar[]> {
  // Los puntos de versiones anteriores se convierten a los tipos actuales.
  return (await leer(CLAVE)).flatMap((l) => {
    const n = l && typeof l === 'object' ? normalizar(l as Record<string, unknown>, (l as { punto?: unknown }).punto) : null;
    return n ? [n] : [];
  });
}
export const guardarLugares = (l: Lugar[]) => AsyncStorage.setItem(CLAVE, JSON.stringify(l));

export async function cargarSenderos(): Promise<Sendero[]> {
  return (await leer(SENDEROS)).flatMap((s) => { const n = normalizarSendero(s); return n ? [n] : []; });
}
export const guardarSenderos = (s: Sendero[]) => AsyncStorage.setItem(SENDEROS, JSON.stringify(s));

export async function cargarBorrador(): Promise<Sendero | null> {
  try { return normalizarSendero(JSON.parse((await AsyncStorage.getItem(BORRADOR)) ?? 'null')); } catch { return null; }
}
export const guardarBorrador = (s: Sendero | null) => (s ? AsyncStorage.setItem(BORRADOR, JSON.stringify(s)) : AsyncStorage.removeItem(BORRADOR));
