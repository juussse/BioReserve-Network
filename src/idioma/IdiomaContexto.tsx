import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { en } from './en';
import { es, type Textos } from './es';
import { fr } from './fr';
import { it } from './it';
import { ja } from './ja';
import { pt } from './pt';
import { yue } from './yue';
import { zh } from './zh';

/** Para agregar un idioma: copia en.ts, tradúcelo y añádelo aquí y en IDIOMAS. */
export const TEXTOS = { es, en, fr, pt, it, zh, yue, ja } satisfies Record<string, Textos>;
export type Idioma = keyof typeof TEXTOS;
export const IDIOMAS: { codigo: Idioma; nombre: string }[] = [
  { codigo: 'es', nombre: 'Español' }, { codigo: 'en', nombre: 'English' }, { codigo: 'fr', nombre: 'Français' }, { codigo: 'pt', nombre: 'Português' },
  { codigo: 'it', nombre: 'Italiano' }, { codigo: 'zh', nombre: '普通话（简体中文）' }, { codigo: 'yue', nombre: '粵語（繁體中文）' },
  { codigo: 'ja', nombre: '日本語' },
];

const CLAVE = 'idioma:v1';
export const esIdioma = (x: unknown): x is Idioma => typeof x === 'string' && Object.hasOwn(TEXTOS, x);

type Local = { languageCode: string | null; languageScriptCode?: string | null; regionCode?: string | null };

/** En chino decide la escritura: quien lee tradicional recibe la versión en chino tradicional. */
function codigo({ languageCode: l, languageScriptCode: escritura, regionCode: region }: Local) {
  if (l !== 'zh') return l;
  return escritura === 'Hant' || (!escritura && ['HK', 'MO', 'TW'].includes(region ?? '')) ? 'yue' : 'zh';
}

/** Primer idioma del teléfono que la app tenga; si no hay ninguno, inglés. */
export const idiomaDelTelefono = (locales: Local[]): Idioma => locales.map(codigo).find(esIdioma) ?? 'en';

type Valor = {
  idioma: Idioma; t: Textos;
  /** Falso hasta que la persona elige por primera vez. */
  elegido: boolean; cargando: boolean;
  previsualizar: (i: Idioma) => void; elegir: (i: Idioma) => void;
  /** Regresa a la pantalla de idioma de la primera vez. */
  volverAElegir: () => void;
};
const Contexto = createContext<Valor | null>(null);

export function IdiomaProvider({ children }: PropsWithChildren) {
  const [idioma, setIdioma] = useState<Idioma>(() => idiomaDelTelefono(getLocales()));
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

  const volverAElegir = useCallback(() => { setElegido(false); AsyncStorage.removeItem(CLAVE).catch(() => {}); }, []);
  const valor = useMemo(() => ({ idioma, t: TEXTOS[idioma], elegido, cargando, previsualizar: setIdioma, elegir, volverAElegir }), [idioma, elegido, cargando, elegir, volverAElegir]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useIdioma necesita IdiomaProvider');
  return v;
}
export const useTextos = () => useIdioma().t;
