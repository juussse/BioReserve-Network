import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { Lugar } from '../mapa/lugares';
import type { Sendero } from '../mapa/senderos';
import { usePrueba } from '../mapa/simulacion';
import { cargarLugares, cargarSenderos, guardarBorrador, guardarLugares, guardarSenderos } from './almacen';

type Valor = {
  lugares: Lugar[]; guardar: (l: Lugar) => Promise<void>; quitar: (id: string) => Promise<void>;
  senderos: Sendero[]; guardarSendero: (s: Sendero) => Promise<void>; quitarSendero: (id: string) => Promise<void>;
  /** Modo prueba activo: todo lo de arriba es la copia de prueba. */
  prueba: boolean; borrarPrueba: () => Promise<void>;
};
const Contexto = createContext<Valor | null>(null);

/** Lista guardada en el teléfono que espera a leer lo anterior antes de escribir, para no borrarlo. */
function useLista<T extends { id: string }>(cargar: () => Promise<T[]>, escribir: (x: T[]) => Promise<void>) {
  const [lista, setLista] = useState<T[]>([]);
  const actual = useRef<T[]>([]);
  const cargado = useRef<Promise<void> | null>(null);
  useEffect(() => { cargado.current = cargar().then((l) => { actual.current = l; setLista(l); }); }, [cargar]);
  const vaciar = useCallback(() => { actual.current = []; setLista([]); }, []);
  const poner = useCallback(async (l: T[]) => { await escribir(l); actual.current = l; setLista(l); }, [escribir]);
  const guardar = useCallback(async (x: T) => { await cargado.current; await poner([...actual.current.filter((y) => y.id !== x.id), x]); }, [poner]);
  const quitar = useCallback(async (id: string) => { await cargado.current; await poner(actual.current.filter((y) => y.id !== id)); }, [poner]);
  return [lista, guardar, quitar, vaciar] as const;
}

/** Puntos y senderos marcados en este teléfono, antes de publicarlos. */
export function RegistroProvider({ children }: PropsWithChildren) {
  // Al cambiar el modo prueba se cargan los datos del otro modo: nunca se mezclan.
  const prueba = usePrueba();
  const cl = useCallback(() => cargarLugares(prueba), [prueba]);
  const gl = useCallback((l: Lugar[]) => guardarLugares(l, prueba), [prueba]);
  const cs = useCallback(() => cargarSenderos(prueba), [prueba]);
  const gs = useCallback((s: Sendero[]) => guardarSenderos(s, prueba), [prueba]);
  const [lugares, guardar, quitar, vaciarLugares] = useLista(cl, gl);
  const [senderos, guardarSendero, quitarSendero, vaciarSenderos] = useLista(cs, gs);
  const borrarPrueba = useCallback(async () => {
    await Promise.all([guardarLugares([], true), guardarSenderos([], true), guardarBorrador(null, true)]);
    if (prueba) { vaciarLugares(); vaciarSenderos(); }
  }, [prueba, vaciarLugares, vaciarSenderos]);
  const valor = useMemo(() => ({ lugares, guardar, quitar, senderos, guardarSendero, quitarSendero, prueba, borrarPrueba }),
    [lugares, guardar, quitar, senderos, guardarSendero, quitarSendero, prueba, borrarPrueba]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useRegistro(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useRegistro necesita RegistroProvider');
  return v;
}
