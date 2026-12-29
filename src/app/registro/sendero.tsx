import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonBorrar } from '../../componentes/formulario';
import { useMensajes } from '../../componentes/Mensajes';
import { Boton } from '../../componentes/ui';
import { color, letra, radio } from '../../lib/tema';
import { distancia, type Punto, textoDistancia } from '../../mapa/geo';
import { BotonMapa, type MandoMapa, MapaReserva, type Ubicacion } from '../../mapa/MapaReserva';
import { largo, normalizarNombre, type Sendero } from '../../mapa/senderos';
import { cargarBorrador, guardarBorrador } from '../../registro/almacen';
import { useRegistro } from '../../registro/RegistroContexto';
import { useMoverPunto } from '../../registro/useMoverPunto';
import { simular, usePrueba } from '../../mapa/simulacion';
import { AvisoPrueba } from '../../registro/AvisoPrueba';

/** Teléfono con que se grabó: al combinar grabaciones sirve para comparar teléfonos. */
const constantes = (Platform.constants ?? {}) as { Brand?: string; Model?: string };
const DISPOSITIVO = [Platform.OS, constantes.Brand, constantes.Model].filter(Boolean).join(' ');

/** Lecturas peores que esto no se guardan: el punto caería lejos del sendero real. */
const PRECISION_MAXIMA = 25;
/** Si no te moviste al menos esto, no se agrega otro punto encima del anterior. */
const PASO_MINIMO = 2;

type Estado = 'listo' | 'grabando' | 'pausa';

/**
 * Grabar un sendero caminando. Guarda cada lectura buena del GPS tal cual llega, la dibuja en el
 * mapa y permite borrar los últimos puntos si alguno cayó mal. La pantalla se queda encendida.
 */
export default function GrabarSendero() {
  useKeepAwake();
  const { guardarSendero, lugares } = useRegistro();
  const { moviles, onMover } = useMoverPunto();
  const { mostrar } = useMensajes();
  const { bottom } = useSafeAreaInsets();
  const mapa = useRef<MandoMapa>(null);
  const prueba = usePrueba();
  const [estado, setEstado] = useState<Estado>('listo');
  // "Grabar otra vez" llega con el nombre y el grupo del sendero: esta grabación se suma a las anteriores.
  const otraVez = useLocalSearchParams<{ nombre?: string; grupo?: string }>();
  const [nombre, setNombre] = useState(otraVez.nombre ?? '');
  const [puntos, setPuntos] = useState<Punto[]>([]);
  const [precisiones, setPrecisiones] = useState<number[]>([]);
  const [aqui, setAqui] = useState<Ubicacion | null>(null);
  const [descartadas, setDescartadas] = useState(0);
  const [permiso, setPermiso] = useState<boolean | null>(null);
  const [nuevo] = useState(() => ({ id: `sendero-${Date.now().toString(36)}`, fecha: new Date().toISOString() }));
  const id = useRef(nuevo.id);
  const inicio = useRef(nuevo.fecha);
  const estadoRef = useRef<Estado>('listo');
  useEffect(() => { estadoRef.current = estado; }, [estado]);
  const centrado = useRef(false);

  // Recupera un sendero que se estaba grabando si la app se cerró.
  useEffect(() => {
    cargarBorrador(prueba).then((b) => {
      if (!b || !b.puntos.length) return;
      id.current = b.id; inicio.current = b.fecha;
      setNombre(b.nombre); setPuntos(b.puntos); setPrecisiones(b.precisiones); setEstado('pausa');
      mostrar('Se recuperó el sendero que estabas grabando. Toca Seguir para continuar.');
    }).catch(() => {});
  }, [mostrar, prueba]);

  // Guarda el avance con cada cambio.
  useEffect(() => {
    if (!puntos.length) return;
    guardarBorrador({ id: id.current, nombre: nombre.trim() || 'Sendero', puntos, precisiones, fecha: inicio.current }, prueba).catch(() => {});
  }, [puntos, precisiones, nombre, prueba]);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let vivo = true;
    (async () => {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!vivo) return;
      setPermiso(granted);
      if (!granted) return;
      sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 1, timeInterval: 1500 }, ({ coords }) => {
        if (!vivo) return;
        const punto: Punto = simular([coords.longitude, coords.latitude]);
        const precision = coords.accuracy ?? 99;
        setAqui({ punto, precision });
        if (!centrado.current) { centrado.current = true; mapa.current?.centrar(punto); }
        if (estadoRef.current !== 'grabando') return;
        if (precision > PRECISION_MAXIMA) { setDescartadas((n) => n + 1); return; }
        setPuntos((ps) => {
          if (ps.length && distancia(ps[ps.length - 1], punto) < PASO_MINIMO) return ps;
          setPrecisiones((pr) => [...pr, Math.round(precision)]);
          return [...ps, punto];
        });
      });
      if (!vivo) sub.remove();
    })().catch(() => setPermiso(false));
    return () => { vivo = false; sub?.remove(); };
  }, []);

  const borrarUltimo = useCallback(() => {
    setPuntos((ps) => ps.slice(0, -1));
    setPrecisiones((pr) => pr.slice(0, -1));
  }, []);

  const terminar = async () => {
    if (puntos.length < 2) { mostrar('Graba al menos dos puntos para guardar el sendero.'); return; }
    const limpio = nombre.trim() || 'Sendero';
    const sendero: Sendero = { id: id.current, nombre: limpio, puntos, precisiones, fecha: inicio.current, grupo: otraVez.grupo ?? normalizarNombre(limpio), dispositivo: DISPOSITIVO };
    try {
      await guardarSendero(sendero);
      await guardarBorrador(null, prueba);
      mostrar(`Sendero guardado: ${puntos.length} puntos, ${textoDistancia(largo(puntos))}.`);
      if (router.canGoBack()) router.back(); else router.replace('/registro');
    } catch {
      mostrar('No se pudo guardar. Revisa el espacio del teléfono.');
    }
  };

  const descartar = async () => {
    await guardarBorrador(null, prueba).catch(() => {});
    if (router.canGoBack()) router.back(); else router.replace('/registro');
  };

  const metros = largo(puntos);
  const grabando = estado === 'grabando';
  const principal = grabando
    ? { icono: 'pause' as const, texto: 'Pausar', accion: () => setEstado('pausa') }
    : { icono: (estado === 'listo' ? 'radio-button-on' : 'play') as 'play', texto: estado === 'listo' ? 'Empezar a grabar' : 'Seguir grabando', accion: () => setEstado('grabando') };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1 }}>
        <MapaReserva mando={mapa} ubicacion={aqui} lugares={lugares} moviles={moviles} onMover={onMover} trazos={[{ id: 'vivo', puntos, vivo: true }]}>
          <BotonMapa icono="locate" etiqueta="Centrar en mí" onPress={() => aqui && mapa.current?.centrar(aqui.punto)} />
        </MapaReserva>
        {/* Agregar puntos sin dejar de grabar: el formulario se abre encima y el GPS sigue. */}
        <Pressable accessibilityRole="button" onPress={() => router.push('/registro/lugar')} style={({ pressed }) => [e.agregar, pressed && { backgroundColor: color.salvia }]}>
          <Ionicons name="add" size={22} color={color.bosque} />
          <Text style={e.agregarTexto}>Agregar punto</Text>
        </Pressable>
        {prueba ? <AvisoPrueba style={{ position: 'absolute', top: 14, left: 14 }} /> : null}
        {grabando ? (
          <Animated.View entering={FadeIn.duration(200)} style={[e.grabando, prueba && { top: 56 }]} accessibilityLiveRegion="polite">
            <View style={e.puntoRojo} />
            <Text style={e.grabandoTexto}>Grabando</Text>
          </Animated.View>
        ) : null}
      </View>
      <Animated.View layout={LinearTransition.duration(220)} style={[e.panel, { paddingBottom: 14 + bottom }]}>
        <TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre del sendero" placeholderTextColor={color.tenue} maxLength={50} style={e.nombre} accessibilityLabel="Nombre del sendero" />
        <View style={e.datos}>
          <Dato valor={String(puntos.length)} etiqueta="puntos" />
          <Dato valor={textoDistancia(metros)} etiqueta="recorrido" />
          <Dato valor={aqui ? `±${Math.round(aqui.precision)} m` : '…'} etiqueta="precisión" alerta={!!aqui && aqui.precision > PRECISION_MAXIMA} />
        </View>
        {permiso === false ? <Text style={e.aviso}>La app no tiene permiso de ubicación. Actívalo en los ajustes del teléfono.</Text>
          : aqui && aqui.precision > PRECISION_MAXIMA && grabando ? <Text style={e.aviso}>Señal débil: los puntos con más de ±{PRECISION_MAXIMA} m no se guardan.</Text> : null}
        <Boton icono={principal.icono} texto={principal.texto} onPress={principal.accion} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable accessibilityRole="button" disabled={!puntos.length} onPress={borrarUltimo}
            style={({ pressed }) => [e.secundario, !puntos.length && { opacity: 0.4 }, pressed && { backgroundColor: color.salvia }]}>
            <Ionicons name="backspace-outline" size={18} color={color.bosque} />
            <Text style={e.secundarioTexto}>Borrar último punto</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={terminar} style={({ pressed }) => [e.secundario, e.contorno, pressed && { backgroundColor: color.salvia }]}>
            <Ionicons name="checkmark" size={18} color={color.hoja} />
            <Text style={[e.secundarioTexto, { color: color.hoja }]}>Terminar</Text>
          </Pressable>
        </View>
        {puntos.length ? <BotonBorrar texto="Descartar sendero" confirmar="Toca otra vez para descartar" onPress={descartar} /> : null}
        {descartadas ? <Text style={e.nota}>{descartadas} lecturas con mala señal no se guardaron.</Text> : null}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

function Dato({ valor, etiqueta, alerta }: { valor: string; etiqueta: string; alerta?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[e.valor, alerta && { color: '#B3361F' }]}>{valor}</Text>
      <Text style={e.etiqueta}>{etiqueta}</Text>
    </View>
  );
}

const e = StyleSheet.create({
  agregar: { position: 'absolute', right: 16, bottom: 40, height: 52, paddingHorizontal: 18, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: color.cielo, boxShadow: '0px 2px 8px rgba(0,0,0,0.25)' },
  agregarTexto: { fontSize: 15, fontFamily: letra.medio, color: color.bosque },
  grabando: { position: 'absolute', top: 14, left: 14, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 34, borderRadius: 17, backgroundColor: 'rgba(25,28,26,0.85)' },
  puntoRojo: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E2462F' },
  grabandoTexto: { color: '#FFFFFF', fontSize: 14, fontFamily: letra.medio },
  panel: { marginTop: -24, paddingHorizontal: 16, paddingTop: 16, gap: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: color.hielo, boxShadow: '0px -2px 12px rgba(0,0,0,0.12)' },
  nombre: { minHeight: 48, paddingHorizontal: 14, borderRadius: 4, borderWidth: 1, borderColor: color.borde, fontSize: 16, color: color.tinta, backgroundColor: color.fondo },
  datos: { flexDirection: 'row', paddingVertical: 4 },
  valor: { fontSize: 20, lineHeight: 26, fontFamily: letra.titulo, color: color.bosque },
  etiqueta: { fontSize: 12, lineHeight: 16, color: color.tenue },
  aviso: { fontSize: 14, lineHeight: 20, color: '#8A2A1B' },
  secundario: { flex: 1, minHeight: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: color.cielo, paddingHorizontal: 10 },
  contorno: { backgroundColor: 'transparent', borderWidth: 1, borderColor: color.borde },
  secundarioTexto: { fontSize: 14, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 13, lineHeight: 18, color: color.tenue, textAlign: 'center' },
  caja: { borderRadius: radio },
});
