import { Image } from 'expo-image';
import * as Network from 'expo-network';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { cargarBlog, guardarBlog } from './almacen';
import { completarTextos, leerBlog } from './blog';
import { REFRESCO_MS } from './config';
import type { BlogGuardado } from './tipos';

type Valor = BlogGuardado & {
  /** Verdadero hasta leer la copia guardada en el teléfono. */
  cargando: boolean;
  actualizando: boolean;
  fallo: boolean;
  conectado: boolean;
  actualizar: () => Promise<void>;
};

const Contexto = createContext<Valor | null>(null);

const hayRed = (s: Network.NetworkState) => s.isConnected !== false && s.isInternetReachable !== false;

export function BlogProvider({ children }: PropsWithChildren) {
  const [blog, setBlog] = useState<BlogGuardado>({ entradas: [], actualizado: null });
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [conectado, setConectado] = useState(true);
  const actual = useRef(blog);
  const ocupado = useRef(false);

  const poner = useCallback((b: BlogGuardado) => {
    actual.current = b;
    setBlog(b);
  }, []);

  const actualizar = useCallback(async () => {
    if (ocupado.current) return;
    ocupado.current = true;
    setActualizando(true);
    try {
      const entradas = await leerBlog(actual.current.entradas);
      const actualizado = new Date().toISOString();
      poner({ entradas, actualizado });
      setFallo(false);
      setActualizando(false);
      await guardarBlog({ entradas, actualizado });

      // En segundo plano: fotos y textos completos, para leerlos después sin conexión.
      const fotos = entradas.flatMap((e) => (e.imagen ? [e.imagen] : []));
      Image.prefetch(fotos, 'disk').catch(() => {});
      const completas = { entradas: await completarTextos(entradas), actualizado };
      poner(completas);
      await guardarBlog(completas);
    } catch {
      setFallo(true);
    } finally {
      setActualizando(false);
      ocupado.current = false;
    }
  }, [poner]);

  useEffect(() => {
    let vivo = true;
    let habiaRed = true;
    let listo = false;

    const alCambiarRed = (s: Network.NetworkState) => {
      const hay = hayRed(s);
      setConectado(hay);
      if (listo && hay && !habiaRed) actualizar();
      habiaRed = hay;
    };
    const red = Network.addNetworkStateListener(alCambiarRed);
    const app = AppState.addEventListener('change', (estado) => {
      const ultima = actual.current.actualizado;
      if (estado === 'active' && listo && (!ultima || Date.now() - Date.parse(ultima) > REFRESCO_MS)) actualizar();
    });

    (async () => {
      const guardado = await cargarBlog();
      if (!vivo) return;
      poner(guardado);
      setCargando(false);
      listo = true;
      Network.getNetworkStateAsync().then(alCambiarRed).catch(() => {});
      actualizar();
    })();

    return () => {
      vivo = false;
      red.remove();
      app.remove();
    };
  }, [actualizar, poner]);

  const valor = useMemo(
    () => ({ ...blog, cargando, actualizando, fallo, conectado, actualizar }),
    [blog, cargando, actualizando, fallo, conectado, actualizar],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useBlog(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useBlog necesita BlogProvider');
  return v;
}
