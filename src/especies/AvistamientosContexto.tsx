import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { type Avistamiento, interpretarAvistamientos } from './avistamientos';
import type { IdEspecie } from './catalogo';
import { borrarFoto, guardarFoto } from './fotos';

const CLAVE = 'avistamientos:v1';
type Valor = {
  lista: Avistamiento[];
  /** Guarda un avistamiento, con foto o sin ella. Falla si el teléfono no tiene espacio. */
  registrar: (especie: IdEspecie | null, foto?: string) => Promise<string>;
  quitar: (id: string) => Promise<void>;
};
const Contexto = createContext<Valor | null>(null);

export function AvistamientosProvider({ children }: PropsWithChildren) {
  const [lista, setLista] = useState<Avistamiento[]>([]);
  const actual = useRef<Avistamiento[]>([]);
  const cargado = useRef<Promise<void> | null>(null);

  useEffect(() => {
    cargado.current = AsyncStorage.getItem(CLAVE).then((x) => { actual.current = interpretarAvistamientos(x); setLista(actual.current); }).catch(() => {});
  }, []);

  const poner = useCallback(async (nueva: Avistamiento[]) => {
    await AsyncStorage.setItem(CLAVE, JSON.stringify(nueva));
    actual.current = nueva;
    setLista(nueva);
  }, []);

  const registrar = useCallback(async (especie: IdEspecie | null, uri?: string) => {
    await cargado.current;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const foto = uri ? await guardarFoto(uri, id) : undefined;
    try {
      await poner([...actual.current, { id, especie, fecha: new Date().toISOString(), ...(foto ? { foto } : {}) }]);
    } catch (falla) {
      if (foto) borrarFoto(foto);
      throw falla;
    }
    return id;
  }, [poner]);

  const quitar = useCallback(async (id: string) => {
    const foto = actual.current.find((a) => a.id === id)?.foto;
    await poner(actual.current.filter((a) => a.id !== id));
    if (foto) borrarFoto(foto);
  }, [poner]);

  const valor = useMemo(() => ({ lista, registrar, quitar }), [lista, registrar, quitar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAvistamientos(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useAvistamientos necesita AvistamientosProvider');
  return v;
}
