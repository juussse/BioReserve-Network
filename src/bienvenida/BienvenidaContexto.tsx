import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { RESERVAS } from '../contenido/reservas';

/** Lo que solo se pregunta o se muestra la primera vez. */
export type Bienvenida = { reserva: string | null; consejos: boolean };
export const SIN_VER: Bienvenida = { reserva: null, consejos: false };

export function interpretarBienvenida(texto: string | null): Bienvenida {
  try {
    const x = JSON.parse(texto ?? 'null');
    return { reserva: RESERVAS.find((r) => r.id === x?.reserva)?.id ?? null, consejos: x?.consejos === true };
  } catch {
    return SIN_VER;
  }
}

const CLAVE = 'bienvenida:v1';
type Valor = Bienvenida & { cargando: boolean; elegirReserva: (id: string) => void; quitarReserva: () => void; verConsejos: () => void; completar: () => void };
const Contexto = createContext<Valor | null>(null);

export function BienvenidaProvider({ children }: PropsWithChildren) {
  const [datos, setDatos] = useState<Bienvenida>(SIN_VER);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE).then((x) => setDatos(interpretarBienvenida(x))).catch(() => {}).finally(() => setCargando(false));
  }, []);

  const poner = useCallback((b: Bienvenida) => {
    setDatos(b);
    AsyncStorage.setItem(CLAVE, JSON.stringify(b)).catch(() => {});
  }, []);

  const valor = useMemo(() => ({
    ...datos, cargando,
    elegirReserva: (reserva: string) => poner({ ...datos, reserva }),
    quitarReserva: () => poner({ ...datos, reserva: null }),
    verConsejos: () => poner({ ...datos, consejos: true }),
    /** Quien llega con el QR de su cabaña ya está en la reserva y lee ahí las instrucciones. */
    completar: () => poner({ reserva: datos.reserva ?? RESERVAS[0].id, consejos: true }),
  }), [datos, cargando, poner]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useBienvenida(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useBienvenida necesita BienvenidaProvider');
  return v;
}
