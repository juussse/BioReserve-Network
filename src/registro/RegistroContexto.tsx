import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { Lugar } from '../mapa/lugares';
import { cargarLugares, guardarLugares } from './almacen';

type Valor = { lugares: Lugar[]; guardar: (l: Lugar) => Promise<void>; quitar: (id: string) => Promise<void> };
const Contexto = createContext<Valor | null>(null);

/** Puntos marcados en este teléfono, antes de publicarlos en lugares.json. */
export function RegistroProvider({ children }: PropsWithChildren) {
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const actual = useRef<Lugar[]>([]);
  const cargado = useRef<Promise<void> | null>(null);

  useEffect(() => { cargado.current = cargarLugares().then((l) => { actual.current = l; setLugares(l); }); }, []);

  const poner = useCallback(async (l: Lugar[]) => { await guardarLugares(l); actual.current = l; setLugares(l); }, []);
  // Espera a leer lo guardado para no reemplazarlo.
  const guardar = useCallback(async (l: Lugar) => { await cargado.current; await poner([...actual.current.filter((x) => x.id !== l.id), l]); }, [poner]);
  const quitar = useCallback((id: string) => poner(actual.current.filter((x) => x.id !== id)), [poner]);

  const valor = useMemo(() => ({ lugares, guardar, quitar }), [lugares, guardar, quitar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useRegistro(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useRegistro necesita RegistroProvider');
  return v;
}
