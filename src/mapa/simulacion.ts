import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { REGISTRO_ACTIVO } from '../lib/config';
import type { Punto } from './geo';

/**
 * Modo prueba del registro: traslada la posición real del GPS a la reserva, para probar el
 * registro de puntos y senderos desde cualquier lugar. La primera lectura cae en las cabañas y
 * después la posición se mueve igual que la persona (mismos metros y misma dirección).
 * Solo existe en la versión de prueba.
 */
const CLAVE = 'registro:modo-prueba:v1';
/** Donde aparece la persona al activar el modo: frente a las cabañas. */
export const ANCLA: Punto = [-97.51006, 15.96715];

let activo = false;
let desplazamiento: Punto | null = null;
const avisos = new Set<() => void>();
const avisar = () => avisos.forEach((f) => f());

if (REGISTRO_ACTIVO) {
  AsyncStorage.getItem(CLAVE).then((v) => { if (v === '1') { activo = true; avisar(); } }).catch(() => {});
}

export function usePrueba(): boolean {
  return useSyncExternalStore((f) => { avisos.add(f); return () => { avisos.delete(f); }; }, () => activo, () => false);
}

export function cambiarPrueba(v: boolean) {
  activo = REGISTRO_ACTIVO && v;
  desplazamiento = null;
  AsyncStorage.setItem(CLAVE, activo ? '1' : '0').catch(() => {});
  avisar();
}

/** Vuelve a colocar a la persona en las cabañas con la siguiente lectura del GPS. */
export function reubicar() {
  desplazamiento = null;
}

/** Posición que ve la app: la real, o la trasladada a la reserva en modo prueba. */
export function simular(p: Punto): Punto {
  if (!activo) return p;
  if (!desplazamiento) desplazamiento = [ANCLA[0] - p[0], ANCLA[1] - p[1]];
  return [p[0] + desplazamiento[0], p[1] + desplazamiento[1]];
}
