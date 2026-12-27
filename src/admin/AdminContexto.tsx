import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Location from 'expo-location';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { simplificar } from '../mapa/geo';
import type { Lugar, Recorridos, Ruta } from '../mapa/recorridos';
import { borrarCurso, borrarTodo, cargarCurso, cargarRecorridos, guardarCurso, guardarRecorridos } from './almacen';
import { agregar, type Lectura, TRAZO_VACIO, type Trazo } from './grabador';

type Fase = 'inactiva' | 'grabando' | 'pausada';
type Valor = {
  sesion: boolean; abrirSesion: () => void; cerrarSesion: () => void;
  datos: Recorridos; guardarRuta: (r: Ruta) => Promise<void>; guardarLugar: (l: Lugar) => Promise<void>; quitar: (id: string) => Promise<void>; vaciar: () => Promise<void>;
  fase: Fase; trazo: Trazo; segundos: number; lectura: Lectura | null; problema: string | null;
  comenzar: () => Promise<void>; pausar: () => void; terminar: () => Promise<string | null>; descartar: () => Promise<void>;
};

const Contexto = createContext<Valor | null>(null);
const nuevoId = (p: string) => `${p}-${Date.now().toString(36)}`;

export function AdminProvider({ children }: PropsWithChildren) {
  const [sesion, setSesion] = useState(false);
  const [datos, setDatos] = useState<Recorridos>({ rutas: [], lugares: [] });
  const [fase, setFase] = useState<Fase>('inactiva');
  const [trazo, setTrazo] = useState<Trazo>(TRAZO_VACIO);
  const [segundos, setSegundos] = useState(0);
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [problema, setProblema] = useState<string | null>(null);
  const ref = useRef({ trazo: TRAZO_VACIO, acumulado: 0, desde: 0, fecha: '', datos: { rutas: [], lugares: [] } as Recorridos });
  const sub = useRef<Location.LocationSubscription | null>(null);

  const tiempo = () => ref.current.acumulado + (ref.current.desde ? (Date.now() - ref.current.desde) / 1000 : 0);
  const respaldar = useCallback(() => guardarCurso({ trazo: ref.current.trazo, segundos: tiempo(), fecha: ref.current.fecha }).catch(() => setProblema('No se pudo guardar el respaldo. Revisa el espacio del teléfono.')), []);

  useEffect(() => {
    cargarRecorridos().then((d) => { ref.current.datos = d; setDatos(d); });
    // Si la app se cerró a medio recorrido, lo recupera en pausa.
    cargarCurso().then((c) => {
      if (!c?.trazo?.tramos?.length) return;
      Object.assign(ref.current, { trazo: { ...c.trazo, abrir: true }, acumulado: c.segundos, fecha: c.fecha });
      setTrazo(ref.current.trazo); setSegundos(c.segundos); setFase('pausada');
    });
    return () => sub.current?.remove();
  }, []);

  useEffect(() => {
    if (fase !== 'grabando') return;
    const reloj = setInterval(() => setSegundos(tiempo()), 1000);
    return () => clearInterval(reloj);
  }, [fase]);

  const detener = useCallback(() => {
    sub.current?.remove(); sub.current = null;
    ref.current.acumulado = tiempo(); ref.current.desde = 0;
    setSegundos(ref.current.acumulado);
    deactivateKeepAwake('ruta').catch(() => {});
  }, []);

  const comenzar = useCallback(async () => {
    if (sub.current) return;
    setProblema(null);
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) { setProblema('La app no tiene permiso de ubicación. Actívalo en los ajustes del teléfono.'); return; }
    const r = ref.current;
    if (!r.fecha) r.fecha = new Date().toISOString();
    r.trazo = { ...r.trazo, abrir: true };
    try {
      sub.current = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 0, timeInterval: 1000 }, ({ coords, timestamp }) => {
        const l: Lectura = { punto: [coords.longitude, coords.latitude], precision: coords.accuracy ?? 999, t: timestamp };
        setLectura(l);
        const z = agregar(r.trazo, l);
        if (z === r.trazo) return;
        r.trazo = z; setTrazo(z); respaldar();
      }, () => setProblema('El GPS dejó de responder. Revisa que la ubicación esté encendida.'));
    } catch {
      setProblema('No se pudo encender el GPS. Revisa que la ubicación del teléfono esté activa.');
      return;
    }
    r.desde = Date.now();
    setFase('grabando');
    activateKeepAwakeAsync('ruta').catch(() => {});
  }, [respaldar]);

  const pausar = useCallback(() => { detener(); setFase('pausada'); respaldar(); }, [detener, respaldar]);

  const limpiar = useCallback(async () => {
    Object.assign(ref.current, { trazo: TRAZO_VACIO, acumulado: 0, desde: 0, fecha: '' });
    setTrazo(TRAZO_VACIO); setSegundos(0); setLectura(null); setFase('inactiva');
    await borrarCurso();
  }, []);

  const poner = useCallback(async (d: Recorridos) => { await guardarRecorridos(d); ref.current.datos = d; setDatos(d); }, []);
  const guardarRuta = useCallback((r: Ruta) => { const d = ref.current.datos; return poner({ ...d, rutas: [...d.rutas.filter((x) => x.id !== r.id), r] }); }, [poner]);
  const guardarLugar = useCallback((l: Lugar) => { const d = ref.current.datos; return poner({ ...d, lugares: [...d.lugares.filter((x) => x.id !== l.id), l] }); }, [poner]);
  const quitar = useCallback((id: string) => { const d = ref.current.datos; return poner({ rutas: d.rutas.filter((x) => x.id !== id), lugares: d.lugares.filter((x) => x.id !== id) }); }, [poner]);

  const terminar = useCallback(async () => {
    detener();
    const { trazo: z, acumulado, fecha, datos: d } = ref.current;
    const tramos = z.tramos.filter((t) => t.length > 1).map((t) => simplificar(t));
    if (!tramos.length) { setFase('pausada'); setProblema('Aún no hay suficientes puntos. Camina unos metros con la pantalla encendida.'); return null; }
    const id = nuevoId('ruta');
    try {
      await guardarRuta({ id, nombre: `Ruta ${d.rutas.length + 1}`, dificultad: 'facil', notas: '', tramos, metros: Math.round(z.metros), segundos: Math.round(acumulado), fecha });
    } catch {
      setFase('pausada'); setProblema('No se pudo guardar la ruta. El recorrido sigue aquí; libera espacio e intenta de nuevo.');
      return null;
    }
    await limpiar();
    return id;
  }, [detener, guardarRuta, limpiar]);

  const descartar = useCallback(async () => { detener(); await limpiar(); }, [detener, limpiar]);
  const vaciar = useCallback(async () => { detener(); await limpiar(); await borrarTodo(); const d = { rutas: [], lugares: [] }; ref.current.datos = d; setDatos(d); }, [detener, limpiar]);

  const valor = useMemo<Valor>(() => ({
    sesion, abrirSesion: () => setSesion(true), cerrarSesion: () => { if (sub.current) pausar(); setSesion(false); },
    datos, guardarRuta, guardarLugar, quitar, vaciar, fase, trazo, segundos, lectura, problema, comenzar, pausar, terminar, descartar,
  }), [sesion, datos, guardarRuta, guardarLugar, quitar, vaciar, fase, trazo, segundos, lectura, problema, comenzar, pausar, terminar, descartar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAdmin(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useAdmin necesita AdminProvider');
  return v;
}
