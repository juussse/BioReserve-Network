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

/** En modo prueba todo se guarda aparte, para no mezclarlo con lo real. */
const k = (clave: string, prueba: boolean) => (prueba ? `${clave}:prueba` : clave);

export async function cargarLugares(prueba = false): Promise<Lugar[]> {
  // Los puntos de versiones anteriores se convierten a los tipos actuales.
  return (await leer(k(CLAVE, prueba))).flatMap((l) => {
    const n = l && typeof l === 'object' ? normalizar(l as Record<string, unknown>, (l as { punto?: unknown }).punto) : null;
    return n ? [n] : [];
  });
}
export const guardarLugares = (l: Lugar[], prueba = false) => AsyncStorage.setItem(k(CLAVE, prueba), JSON.stringify(l));

export async function cargarSenderos(prueba = false): Promise<Sendero[]> {
  return (await leer(k(SENDEROS, prueba))).flatMap((s) => { const n = normalizarSendero(s); return n ? [n] : []; });
}
export const guardarSenderos = (s: Sendero[], prueba = false) => AsyncStorage.setItem(k(SENDEROS, prueba), JSON.stringify(s));

export async function cargarBorrador(prueba = false): Promise<Sendero | null> {
  try { return normalizarSendero(JSON.parse((await AsyncStorage.getItem(k(BORRADOR, prueba))) ?? 'null')); } catch { return null; }
}
export const guardarBorrador = (s: Sendero | null, prueba = false) => (s ? AsyncStorage.setItem(k(BORRADOR, prueba), JSON.stringify(s)) : AsyncStorage.removeItem(k(BORRADOR, prueba)));
