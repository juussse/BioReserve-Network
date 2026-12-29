import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { validarCabana } from '../lib/qr';

export type Visita = { tipo: 'huesped' | 'visita' | null; cabana: number | null };
export const SIN_ELEGIR: Visita = { tipo: null, cabana: null };

/** Lee lo guardado sin confiar en su forma. */
export function interpretarVisita(texto: string | null): Visita {
  try {
    const x = JSON.parse(texto ?? 'null');
    if (x?.tipo === 'visita') return { tipo: 'visita', cabana: null };
    if (x?.tipo === 'huesped') return { tipo: 'huesped', cabana: validarCabana(String(x.cabana)) };
  } catch {
    // Dato dañado: se vuelve a preguntar.
  }
  return SIN_ELEGIR;
}

const CLAVE = 'visita:v1';
type Valor = Visita & { cargando: boolean; elegirTipo: (tipo: 'huesped' | 'visita') => void; quitarTipo: () => void; ponerCabana: (n: number) => void };
const Contexto = createContext<Valor | null>(null);

export function VisitaProvider({ children }: PropsWithChildren) {
  const [visita, setVisita] = useState<Visita>(SIN_ELEGIR);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE).then((x) => setVisita(interpretarVisita(x))).catch(() => {}).finally(() => setCargando(false));
  }, []);

  const poner = useCallback((v: Visita) => {
    setVisita(v);
    AsyncStorage.setItem(CLAVE, JSON.stringify(v)).catch(() => {});
  }, []);
  const elegirTipo = useCallback((tipo: 'huesped' | 'visita') => poner({ tipo, cabana: null }), [poner]);
  /** Leer el QR de una cabaña convierte a cualquiera en huésped. */
  const ponerCabana = useCallback((cabana: number) => poner({ tipo: 'huesped', cabana }), [poner]);

  const quitarTipo = useCallback(() => poner(SIN_ELEGIR), [poner]);
  const valor = useMemo(() => ({ ...visita, cargando, elegirTipo, quitarTipo, ponerCabana }), [visita, cargando, elegirTipo, quitarTipo, ponerCabana]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useVisita(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useVisita necesita VisitaProvider');
  return v;
}
