import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';

import { hayTraductor, traducir } from '../../modules/traductor';
import type { Idioma } from '../idioma/IdiomaContexto';
import type { Entrada } from './tipos';

/**
 * El blog viene en español de la página. En otros idiomas se traduce en el propio teléfono
 * (ML Kit): la primera vez se baja el modelo del idioma y después funciona sin internet.
 * Cada traducción se guarda para no repetirla.
 */
const DESTINO: Record<Idioma, string | null> = { es: null, en: 'en', fr: 'fr', pt: 'pt', it: 'it', zh: 'zh', yue: 'zh', ja: 'ja' };

type Partes = Pick<Entrada, 'titulo' | 'resumen' | 'cuerpo'>;
export type Estado = 'original' | 'traduciendo' | 'traducida' | 'falla';

const memoria = new Map<string, Partes>();
// Una traducción a la vez: evita bajar el mismo modelo varias veces al abrir el blog.
let fila: Promise<unknown> = Promise.resolve();
const enFila = <T>(f: () => Promise<T>): Promise<T> => { const p = fila.then(f, f); fila = p.catch(() => {}); return p; };

const clave = (e: Entrada, destino: string, completa: boolean) => `blog:traduccion:v1:${destino}:${e.id}:${completa ? e.cuerpo?.length ?? 0 : 'r'}`;

async function traducirPartes(e: Entrada, destino: string, completa: boolean): Promise<Partes> {
  const k = clave(e, destino, completa);
  const hay = memoria.get(k);
  if (hay) return hay;
  const guardada = await AsyncStorage.getItem(k).catch(() => null);
  if (guardada) { const p = JSON.parse(guardada) as Partes; memoria.set(k, p); return p; }
  const cuerpo = completa ? e.cuerpo ?? [] : [];
  const r = await enFila(() => traducir([e.titulo, e.resumen, ...cuerpo.map((b) => b.texto)], 'es', destino));
  const partes: Partes = { titulo: r[0], resumen: r[1], ...(completa && e.cuerpo ? { cuerpo: cuerpo.map((b, i) => ({ ...b, texto: r[i + 2] ?? b.texto })) } : {}) };
  memoria.set(k, partes);
  AsyncStorage.setItem(k, JSON.stringify(partes)).catch(() => {});
  return partes;
}

/**
 * La entrada en el idioma de la persona. `completa` traduce también el texto completo (para leerla);
 * si no, solo el título y el resumen (para las tarjetas). `original` la muestra sin traducir.
 */
export function useEntradaTraducida(entrada: Entrada | undefined, idioma: Idioma, completa: boolean, original = false) {
  const destino = DESTINO[idioma];
  const activa = !!entrada && !!destino && hayTraductor && !original;
  const k = entrada && destino ? clave(entrada, destino, completa) : '';
  const [hecha, setHecha] = useState<{ k: string; partes: Partes } | null>(null);
  const [falla, setFalla] = useState<string | null>(null);
  useEffect(() => {
    if (!activa || !entrada || !destino) return;
    let vivo = true;
    traducirPartes(entrada, destino, completa)
      .then((partes) => { if (vivo) setHecha({ k, partes }); })
      .catch(() => { if (vivo) setFalla(k); });
    return () => { vivo = false; };
  }, [activa, k]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const lista = activa && hecha?.k === k ? hecha.partes : activa ? memoria.get(k) : undefined;
    const estado: Estado = !activa ? 'original' : lista ? 'traducida' : falla === k ? 'falla' : 'traduciendo';
    return { entrada: entrada && lista ? { ...entrada, ...lista } : entrada, estado, traducible: !!destino && hayTraductor };
  }, [activa, hecha, k, falla, entrada, destino]);
}
