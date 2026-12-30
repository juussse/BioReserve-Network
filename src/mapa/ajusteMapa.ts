import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { REGISTRO_ACTIVO } from '../lib/config';

/**
 * Ajuste del dibujo del mapa, hecho en la reserva desde Registro: mueve la imagen del mapa
 * (no los puntos ni los senderos) unos metros para que coincida con lo grabado con el GPS.
 * Se guarda en el teléfono y va en el archivo que se exporta, para fijarlo después en el mapa
 * de todos al volver a generar las imágenes.
 */
export type AjusteMapa = { este: number; norte: number };

const CLAVE = 'registro:ajuste-mapa:v1';
const CERO: AjusteMapa = { este: 0, norte: 0 };
let actual: AjusteMapa = CERO;
const avisos = new Set<() => void>();
const avisar = () => avisos.forEach((f) => f());

if (REGISTRO_ACTIVO) {
  AsyncStorage.getItem(CLAVE).then((v) => {
    const x = v ? JSON.parse(v) : null;
    if (x && Number.isFinite(x.este) && Number.isFinite(x.norte)) { actual = { este: x.este, norte: x.norte }; avisar(); }
  }).catch(() => {});
}

export function useAjusteMapa(): AjusteMapa {
  return useSyncExternalStore((f) => { avisos.add(f); return () => { avisos.delete(f); }; }, () => actual, () => CERO);
}

export const ajusteActual = () => actual;

/** Mueve el dibujo; los valores se redondean a centímetros. */
export function cambiarAjuste(a: AjusteMapa) {
  if (!REGISTRO_ACTIVO) return;
  actual = { este: Math.round(a.este * 100) / 100, norte: Math.round(a.norte * 100) / 100 };
  AsyncStorage.setItem(CLAVE, JSON.stringify(actual)).catch(() => {});
  avisar();
}

export function textoAjuste({ este, norte }: AjusteMapa): string {
  if (!este && !norte) return 'Sin mover';
  const p: string[] = [];
  if (norte) p.push(`${Math.abs(norte).toFixed(2).replace(/\.?0+$/, '')} m al ${norte > 0 ? 'norte' : 'sur'}`);
  if (este) p.push(`${Math.abs(este).toFixed(2).replace(/\.?0+$/, '')} m al ${este > 0 ? 'este' : 'oeste'}`);
  return `Movido ${p.join(' y ')}`;
}
