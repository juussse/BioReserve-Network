import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { en } from './en';
import { es, type Textos } from './es';
import { fr } from './fr';
import { pt } from './pt';

/** Para agregar un idioma: copia en.ts, tradúcelo y añádelo aquí y en IDIOMAS. */
export const TEXTOS = { es, en, fr, pt } satisfies Record<string, Textos>;
export type Idioma = keyof typeof TEXTOS;
export const IDIOMAS: { codigo: Idioma; nombre: string }[] = [
  { codigo: 'es', nombre: 'Español' }, { codigo: 'en', nombre: 'English' }, { codigo: 'fr', nombre: 'Français' }, { codigo: 'pt', nombre: 'Português' },
];

const CLAVE = 'idioma:v1';
export const esIdioma = (x: unknown): x is Idioma => typeof x === 'string' && Object.hasOwn(TEXTOS, x);

/** Primer idioma del teléfono que la app tenga; si no hay ninguno, inglés. */
export const idiomaDelTelefono = (codigos: (string | null)[]): Idioma => codigos.find(esIdioma) ?? 'en';

type Valor = {
  idioma: Idioma; t: Textos;
  /** Falso hasta que la persona elige por primera vez. */
  elegido: boolean; cargando: boolean;
  previsualizar: (i: Idioma) => void; elegir: (i: Idioma) => void;
};
const Contexto = createContext<Valor | null>(null);

export function IdiomaProvider({ children }: PropsWithChildren) {
  const [idioma, setIdioma] = useState<Idioma>(() => idiomaDelTelefono(getLocales().map((l) => l.languageCode)));
  const [elegido, setElegido] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((x) => { if (esIdioma(x)) { setIdioma(x); setElegido(true); } })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  const elegir = useCallback((i: Idioma) => {
    setIdioma(i);
    setElegido(true);
    // Si no se puede guardar, vale para esta sesión y se vuelve a preguntar después.
    AsyncStorage.setItem(CLAVE, i).catch(() => {});
  }, []);

  const valor = useMemo(() => ({ idioma, t: TEXTOS[idioma], elegido, cargando, previsualizar: setIdioma, elegir }), [idioma, elegido, cargando, elegir]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useIdioma necesita IdiomaProvider');
  return v;
}
export const useTextos = () => useIdioma().t;
