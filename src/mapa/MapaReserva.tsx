import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { memo, type ReactNode, type Ref, useCallback, useImperativeHandle, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, type SharedValue, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { useTextos } from '../idioma/IdiomaContexto';
import { color, sombra } from '../lib/tema';
import { useAjusteMapa } from './ajusteMapa';
import { desproyectar, proyectar, type Punto, UNIDADES_POR_METRO } from './geo';
import { iconoLugar, type Lugar } from './lugares';
import { ALTO_TOTAL, ANCHO_TOTAL, ENTORNO, RESERVA, ROTULOS } from './entorno';
import { ALTO, ANCHO, GENERAL, TESELA, TESELAS } from './teselas';
import { TESELA_ENTORNO, TESELAS_ENTORNO } from './teselasEntorno';

const LOGO = require('../../assets/logo.png');
const RUTA_LLEGADA = require('../contenido/rutaLlegada.json') as Punto[];
/** La ruta de llegada en unidades del mapa: [x0, y0, x1, y1, …]. */
const RUTA_XY = RUTA_LLEGADA.flatMap((p) => { const { x, y } = proyectar(p); return [x, y]; });
const PathAnimado = Animated.createAnimatedComponent(Path);

/** rumbo: hacia dónde mira el teléfono, en grados desde el norte (null si no hay brújula). */
export type Ubicacion = { punto: Punto; precision: number; rumbo?: number | null };
export type MandoMapa = { centrar: (p: Punto, acercamiento?: number) => void };
type Vista = { x: number; y: number; k: number };

/** Las cabañas y los baños, al abrir el mapa. */
const CENTRO = proyectar([-97.51006, 15.96715]);
/** Acercamiento al centrar en la persona. */
const K_INICIAL = 3.4;
/**
 * Al abrir, antes de saber dónde está la persona (o si está lejos), se ve la reserva completa a lo
 * alto: costa, dunas, caminos y cabañas. Al ubicarla, el mapa se acerca hasta ella.
 */
const K_ABIERTO = 0.95;
const OCEANO = proyectar([-97.5128, 15.9636]);
const K_MAX = 14;
/** Por debajo de este acercamiento basta la imagen general. */
const K_DETALLE = 0.6;
/** La imagen de los alrededores tiene 2.7 unidades por píxel; de aquí en adelante se ven sus teselas nítidas. */
const K_DETALLE_ENTORNO = 0.35;

/**
 * El mapa es una imagen fija dividida en teselas que solo se mueve y escala en la capa gráfica:
 * nada se vuelve a dibujar al arrastrar, así que no parpadea. Las teselas nítidas aparecen
 * sobre la imagen general cuando se acerca la vista.
 */
const Imagen = memo(function Imagen({ vista, marco }: { vista: Vista; marco: { ancho: number; alto: number } }) {
  // Alrededores: caminos y ruta nítidos cuando se acerca la vista.
  const cercanas = useMemo(() => {
    if (vista.k < K_DETALLE_ENTORNO || !marco.ancho) return [];
    const mx = marco.ancho / 2 / vista.k + TESELA_ENTORNO / 2, my = marco.alto / 2 / vista.k + TESELA_ENTORNO / 2;
    return TESELAS_ENTORNO.filter(({ fila, col }) => {
      const x = col * TESELA_ENTORNO, y = fila * TESELA_ENTORNO;
      return x + TESELA_ENTORNO > vista.x - mx && x < vista.x + mx && y + TESELA_ENTORNO > vista.y - my && y < vista.y + my;
    });
  }, [vista, marco]);
  const visibles = useMemo(() => {
    if (vista.k < K_DETALLE || !marco.ancho) return [];
    const mx = marco.ancho / 2 / vista.k + TESELA / 2, my = marco.alto / 2 / vista.k + TESELA / 2;
    return TESELAS.filter(({ fila, col }) => {
      const x = RESERVA.x + col * TESELA, y = RESERVA.y + fila * TESELA;
      return x + TESELA > vista.x - mx && x < vista.x + mx && y + TESELA > vista.y - my && y < vista.y + my;
    });
  }, [vista, marco]);
  return (
    <>
      <Image source={ENTORNO} style={{ position: 'absolute', left: 0, top: 0, width: ANCHO_TOTAL, height: ALTO_TOTAL }} contentFit="fill" />
      {cercanas.map((t) => (
        <Image key={`e${t.fila}-${t.col}`} source={t.fuente} transition={180} contentFit="fill"
          style={{ position: 'absolute', left: t.col * TESELA_ENTORNO, top: t.fila * TESELA_ENTORNO, width: TESELA_ENTORNO, height: TESELA_ENTORNO }} />
      ))}
      <Image source={GENERAL} style={{ position: 'absolute', left: RESERVA.x, top: RESERVA.y, width: ANCHO, height: ALTO }} contentFit="fill" />
      {visibles.map((t) => (
        <Image key={`${t.fila}-${t.col}`} source={t.fuente} transition={180} contentFit="fill"
          style={{ position: 'absolute', left: RESERVA.x + t.col * TESELA, top: RESERVA.y + t.fila * TESELA, width: TESELA, height: TESELA }} />
      ))}
    </>
  );
});

type Props = {
  lugares?: Lugar[]; ubicacion?: Ubicacion | null; elegido?: string | null; onElegir?: (id: string) => void;
  mando?: Ref<MandoMapa>; children?: ReactNode;
  /** Senderos en bruto: cada punto grabado se ve. El último del que se graba, resaltado. */
  trazos?: { id: string; puntos: Punto[]; vivo?: boolean; publicado?: boolean }[];
  /** Puntos que se pueden arrastrar (los marcados en este teléfono) y qué hacer al soltarlos. */
  moviles?: ReadonlySet<string>; onMover?: (id: string, punto: Punto) => void;
  /** Espacio que ocupan otros elementos arriba del mapa. */
  arriba?: number;
};

export function MapaReserva({ lugares = [], ubicacion, elegido, onElegir, mando, children, arriba = 14, trazos = [], moviles, onMover }: Props) {
  const t = useTextos();
  const [marco, setMarco] = useState({ ancho: 0, alto: 0 });
  const ajuste = useAjusteMapa();
  const [vista, setVista] = useState<Vista>({ ...CENTRO, k: K_ABIERTO });
  const x = useSharedValue(CENTRO.x);
  const y = useSharedValue(CENTRO.y);
  const k = useSharedValue(K_ABIERTO);
  const mw = useSharedValue(0);
  const mh = useSharedValue(0);

  /** Mantiene el mapa llenando la pantalla: no se ve nada fuera de sus bordes. */
  const ajustar = (v: Vista): Vista => {
    'worklet';
    const kk = Math.min(K_MAX, Math.max(Math.max(mw.get() / ANCHO_TOTAL, mh.get() / ALTO_TOTAL), v.k));
    const hx = mw.get() / 2 / kk, hy = mh.get() / 2 / kk;
    return { k: kk, x: Math.min(ANCHO_TOTAL - hx, Math.max(hx, v.x)), y: Math.min(ALTO_TOTAL - hy, Math.max(hy, v.y)) };
  };
  const asentar = () => {
    'worklet';
    scheduleOnRN(setVista, { x: x.get(), y: y.get(), k: k.get() });
  };
  const mover = (v: Vista) => {
    const n = ajustar(v);
    x.set(withTiming(n.x, { duration: 320 }));
    y.set(withTiming(n.y, { duration: 320 }));
    k.set(withTiming(n.k, { duration: 320 }, (fin) => { 'worklet'; if (fin) asentar(); }));
  };

  useImperativeHandle(mando, () => ({ centrar: (p, kk) => mover({ ...proyectar(p), k: kk ?? Math.max(K_INICIAL, k.get()) }) }));

  const arrastre = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      const n = ajustar({ x: x.get() - e.changeX / k.get(), y: y.get() - e.changeY / k.get(), k: k.get() });
      x.set(n.x); y.set(n.y);
    },
    onDeactivate: asentar,
  });
  const pellizco = usePinchGesture({
    onUpdate: (e) => {
      'worklet';
      const antes = k.get();
      const kk = ajustar({ x: x.get(), y: y.get(), k: antes * e.scaleChange }).k;
      const r = 1 / antes - 1 / kk;
      const n = ajustar({ x: x.get() + (e.focalX - mw.get() / 2) * r, y: y.get() + (e.focalY - mh.get() / 2) * r, k: kk });
      k.set(n.k); x.set(n.x); y.set(n.y);
    },
    onDeactivate: asentar,
  });
  const gesto = useSimultaneousGestures(arrastre, pellizco);

  // La vista gira alrededor de su centro: el punto (px, py) del mapa queda en pantalla en
  // centro + traslado + k · (p − mitad). Se despeja el traslado para que (x, y) quede al centro.
  const estiloMapa = useAnimatedStyle(() => ({
    transform: [
      { translateX: mw.get() / 2 - ANCHO_TOTAL / 2 - (x.get() - ANCHO_TOTAL / 2) * k.get() },
      { translateY: mh.get() / 2 - ALTO_TOTAL / 2 - (y.get() - ALTO_TOTAL / 2) * k.get() },
      { scale: k.get() },
    ],
  }));

  const aqui = ubicacion ? proyectar(ubicacion.punto) : null;
  const margen = Math.min(ubicacion?.precision ?? 0, 500) * UNIDADES_POR_METRO;
  const centro = { left: marco.ancho / 2, top: marco.alto / 2 };

  return (
    <View style={e.marco} onLayout={(ev) => {
      const { width, height } = ev.nativeEvent.layout;
      mw.set(width); mh.set(height);
      setMarco({ ancho: width, alto: height });
      const n = ajustar({ x: x.get(), y: y.get(), k: k.get() });
      x.set(n.x); y.set(n.y); k.set(n.k); setVista(n);
    }}>
      <GestureDetector gesture={gesto}>
        <View style={StyleSheet.absoluteFill} collapsable={false} accessibilityLabel={t.mapa.descripcion}>
          <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: ANCHO_TOTAL, height: ALTO_TOTAL }, estiloMapa]}>
            {/* El dibujo del mapa se puede mover unos metros desde Registro (ajusteMapa.ts); puntos y senderos no. */}
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: ANCHO_TOTAL, height: ALTO_TOTAL, transform: [{ translateX: ajuste.este * UNIDADES_POR_METRO }, { translateY: -ajuste.norte * UNIDADES_POR_METRO }] }}>
              <Imagen vista={vista} marco={marco} />
            </View>
            <ZonasRiesgo lugares={lugares} />
            {trazos.map((t) => <Trazo key={t.id} puntos={t.puntos} vivo={t.vivo} publicado={t.publicado} k={vista.k} />)}
          </Animated.View>
          {marco.ancho ? <RutaVectorial vista={vista} marco={marco} x={x} y={y} k={k} /> : null}
          {marco.ancho ? (
            <>
              <Fijo p={OCEANO} x={x} y={y} k={k} centro={centro}><Text style={e.oceano}>{t.mapa.oceano}</Text></Fijo>
              <Fijo p={ROTULOS.pinotepa} x={x} y={y} k={k} centro={centro}><Text style={[e.rotulo, e.rotuloAncho]}>← Pinotepa</Text></Fijo>
              <Fijo p={ROTULOS.puerto} x={x} y={y} k={k} centro={centro}><Text style={[e.rotulo, e.rotuloAncho]}>Puerto Escondido →</Text></Fijo>
              <Fijo p={ROTULOS.pueblo} x={x} y={y} k={k} centro={centro}><Text style={[e.rotulo, e.rotuloAncho]}>Cerro Hermoso</Text></Fijo>
              <Fijo p={ROTULOS.cruce} x={x} y={y} k={k} centro={centro} etiqueta={t.mapa.cruce}>
                <View style={e.cruce} /><Text style={[e.rotulo, e.rotuloAncho, e.rotuloCruce]}>{t.mapa.cruce}</Text>
              </Fijo>
              {lugares.filter((l) => l.tipo !== 'riesgo' || moviles?.has(l.id)).map((l) => (
                <Marcador key={l.id} lugar={l} x={x} y={y} k={k} centro={centro} elegido={l.id === elegido} onPress={onElegir ? () => onElegir(l.id) : undefined}
                  onMover={onMover && moviles?.has(l.id) ? (punto) => onMover(l.id, punto) : undefined} />
              ))}
              {/* El punto azul va al final para que quede encima de todo; no recibe toques. */}
              {aqui ? (
                <FijoSuave p={aqui} x={x} y={y} k={k} centro={centro} etiqueta={t.mapa.aqui}>
                  <Margen radio={margen} k={k} />
                  {ubicacion?.rumbo != null ? <Haz rumbo={ubicacion.rumbo} /> : null}
                  <View style={e.punto} />
                </FijoSuave>
              ) : null}
            </>
          ) : null}
        </View>
      </GestureDetector>
      <View style={[e.controles, { top: arriba }]} pointerEvents="box-none">
        {children}
        <BotonMapa icono="add" etiqueta={t.mapa.acercar} onPress={() => mover({ x: x.get(), y: y.get(), k: k.get() * 1.7 })} />
        <BotonMapa icono="remove" etiqueta={t.mapa.alejar} onPress={() => mover({ x: x.get(), y: y.get(), k: k.get() / 1.7 })} />
      </View>
    </View>
  );
}

/**
 * La ruta amarilla de llegada, como vector en coordenadas de pantalla: al detenerse el mapa se vuelve a
 * trazar con el acercamiento actual, así se ve nítida (y suavizada) a cualquier zoom y su grosor no
 * cambia. Mientras se arrastra o pellizca, solo sigue al mapa.
 */
/** Separación de los puntitos y de cada ola de brillo, en píxeles de pantalla. */
const PASO_PUNTOS = 14, PASO_OLA = 420;
const RutaVectorial = memo(function RutaVectorial({ vista, marco, x, y, k }: { vista: Vista; marco: { ancho: number; alto: number }; x: SharedValue<number>; y: SharedValue<number>; k: SharedValue<number> }) {
  const d = useMemo(() => {
    const cx = marco.ancho / 2 - vista.x * vista.k, cy = marco.alto / 2 - vista.y * vista.k;
    let r = '';
    for (let i = 0; i < RUTA_XY.length; i += 2) {
      r += (i ? 'L' : 'M') + (cx + RUTA_XY[i] * vista.k).toFixed(1) + ' ' + (cy + RUTA_XY[i + 1] * vista.k).toFixed(1);
    }
    return r;
  }, [vista, marco]);
  const sigue = useAnimatedStyle(() => ({
    transform: [
      { translateX: (vista.x - x.get()) * k.get() },
      { translateY: (vista.y - y.get()) * k.get() },
      { scale: k.get() / vista.k },
    ],
  }), [vista]);
  // Puntitos que avanzan por la ruta y, encima, un brillo suave que pasa como ola.
  const quieto = useReducedMotion();
  const avance = useSharedValue(0);
  useEffect(() => {
    if (quieto) return;
    avance.set(withRepeat(withTiming(1, { duration: 9000, easing: Easing.linear }), -1, false));
  }, [avance, quieto]);
  const puntitos = useAnimatedProps(() => ({ strokeDashoffset: -avance.get() * PASO_PUNTOS * 40 }));
  const ola = useAnimatedProps(() => ({ strokeDashoffset: -avance.get() * PASO_OLA * 3 }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, sigue]} pointerEvents="none">
      <Svg width={marco.ancho} height={marco.alto}>
        <Path d={d} stroke="rgba(60,44,12,0.45)" strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={d} stroke="#FFC83C" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <PathAnimado d={d} animatedProps={puntitos} stroke="rgba(255,253,240,0.9)" strokeWidth={1.8} strokeDasharray={`0.1 ${PASO_PUNTOS}`} strokeLinecap="round" fill="none" />
        {quieto ? null : <PathAnimado d={d} animatedProps={ola} stroke="rgba(255,255,255,0.4)" strokeWidth={5} strokeDasharray={`70 ${PASO_OLA - 70}`} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      </Svg>
    </Animated.View>
  );
});

type Posicion = { x: SharedValue<number>; y: SharedValue<number>; k: SharedValue<number>; centro: { left: number; top: number } };

/** Algo que sigue a un punto del mapa sin cambiar de tamaño al acercar. */
function Fijo({ p, x, y, k, centro, etiqueta, children }: Posicion & { p: { x: number; y: number }; etiqueta?: string; children: ReactNode }) {
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: (p.x - x.get()) * k.get() }, { translateY: (p.y - y.get()) * k.get() }] }), [p.x, p.y]);
  return (
    <Animated.View pointerEvents="none" accessible={!!etiqueta} accessibilityLabel={etiqueta} style={[{ position: 'absolute', ...centro, alignItems: 'center' }, estilo]}>
      <View style={{ position: 'absolute', alignItems: 'center', transform: [{ translateY: -10 }] }}>{children}</View>
    </Animated.View>
  );
}

/**
 * Como Fijo, pero al cambiar de posición se desliza hasta la nueva en vez de saltar: el punto
 * azul se mueve suave entre una lectura del GPS y la siguiente.
 */
function FijoSuave({ p, x, y, k, centro, etiqueta, children }: Posicion & { p: { x: number; y: number }; etiqueta?: string; children: ReactNode }) {
  const quieto = useReducedMotion();
  const px = useSharedValue(p.x), py = useSharedValue(p.y);
  useEffect(() => {
    // Un salto grande (por ejemplo al activar la ubicación) no se anima.
    const lejos = Math.hypot(p.x - px.get(), p.y - py.get()) > 80;
    const ir = (v: number) => (quieto || lejos ? v : withTiming(v, { duration: 900, easing: Easing.out(Easing.quad) }));
    px.set(ir(p.x)); py.set(ir(p.y));
  }, [p.x, p.y, px, py, quieto]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: (px.get() - x.get()) * k.get() }, { translateY: (py.get() - y.get()) * k.get() }] }));
  return (
    <Animated.View pointerEvents="none" accessible={!!etiqueta} accessibilityLabel={etiqueta} style={[{ position: 'absolute', ...centro, alignItems: 'center' }, estilo]}>
      <View style={{ position: 'absolute', alignItems: 'center', transform: [{ translateY: -10 }] }}>{children}</View>
    </Animated.View>
  );
}

function Margen({ radio, k }: { radio: number; k: SharedValue<number> }) {
  const estilo = useAnimatedStyle(() => {
    const d = Math.max(24, radio * k.get() * 2);
    return { width: d, height: d, borderRadius: d / 2, top: 10 - d / 2 };
  }, [radio]);
  return <Animated.View style={[e.margen, estilo]} />;
}

/** El haz que sale del punto azul hacia donde mira el teléfono. Gira por el camino más corto. */
function Haz({ rumbo }: { rumbo: number }) {
  const giro = useSharedValue(rumbo);
  useEffect(() => {
    const actual = giro.get();
    const paso = ((rumbo - actual + 540) % 360) - 180;
    giro.set(withTiming(actual + paso, { duration: 200 }));
  }, [rumbo, giro]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ rotate: `${giro.get()}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 120, height: 120, top: 10 - 60 }, estilo]}>
      <Svg width={120} height={120}>
        <Defs>
          <RadialGradient id="haz" cx="60" cy="60" r="58" gradientUnits="userSpaceOnUse">
            <Stop offset="0.1" stopColor="#1C6EBE" stopOpacity="0.55" />
            <Stop offset="1" stopColor="#1C6EBE" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Path d="M60 60 L37.8 6.4 A58 58 0 0 1 82.2 6.4 Z" fill="url(#haz)" />
      </Svg>
    </Animated.View>
  );
}

/** Un punto del mapa. Conserva su tamaño al acercar o alejar. Las zonas de riesgo no pasan por aquí. */
function Marcador({ lugar, x, y, k, centro, elegido, onPress, onMover }: Posicion & { lugar: Lugar; elegido: boolean; onPress?: () => void; onMover?: (p: Punto) => void }) {
  const p = proyectar(lugar.punto);
  // Arrastre: se mantiene presionado, vibra apenas y se mueve con el dedo. Al soltar, esa es la
  // nueva posición. dx y dy están en unidades del mapa y vuelven a 0 cuando llega la posición nueva.
  const dx = useSharedValue(0), dy = useSharedValue(0), alzado = useSharedValue(0);
  useEffect(() => { dx.set(0); dy.set(0); }, [p.x, p.y, dx, dy]);
  const vibrar = useCallback(() => { Haptics.selectionAsync().catch(() => {}); }, []);
  const soltar = useCallback((nx: number, ny: number) => onMover?.(desproyectar({ x: nx, y: ny })), [onMover]);
  const tomar = usePanGesture({
    enabled: !!onMover,
    activateAfterLongPress: 380,
    onActivate: () => { 'worklet'; alzado.set(withSpring(1, { damping: 14, stiffness: 220 })); scheduleOnRN(vibrar); },
    onUpdate: (ev) => { 'worklet'; dx.set(ev.translationX / k.get()); dy.set(ev.translationY / k.get()); },
    onDeactivate: () => { 'worklet'; alzado.set(withSpring(0, { damping: 14, stiffness: 220 })); scheduleOnRN(soltar, p.x + dx.get(), p.y + dy.get()); },
  });
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: (p.x + dx.get() - x.get()) * k.get() }, { translateY: (p.y + dy.get() - y.get()) * k.get() }] }), [p.x, p.y]);
  const levantado = useAnimatedStyle(() => ({ transform: [{ translateY: -10 * alzado.get() }, { scale: 1 + 0.3 * alzado.get() }], opacity: 1 - 0.1 * alzado.get() }));
  const chico = lugar.tipo === 'flora' || lugar.tipo === 'interes' || lugar.tipo === 'riesgo';
  const medio = chico ? 4 : 15;
  // Crece con un pequeño rebote al elegirlo y vuelve suave al soltarlo.
  const quieto = useReducedMotion();
  const tam = useSharedValue(1);
  useEffect(() => {
    const meta = elegido ? (chico ? 1.7 : 1.12) : 1;
    tam.set(quieto ? meta : withSpring(meta, { damping: 13, stiffness: 180, mass: 0.7 }));
  }, [elegido, chico, quieto, tam]);
  const crece = useAnimatedStyle(() => ({ transform: [{ scale: tam.get() }] }));
  let marca: ReactNode;
  if (chico) {
    marca = <Animated.View style={[e.puntito, { backgroundColor: lugar.tipo === 'flora' ? VERDE_FLORA : lugar.tipo === 'riesgo' ? ROJO_RIESGO : AMBAR_INTERES }, elegido && e.puntitoElegido, crece]} />;
  } else if (lugar.clase === 'entrada') {
    marca = <Animated.View style={[e.cuadro, e.cuadroLogo, elegido && e.elegido, crece]}><Image source={LOGO} style={{ width: 24, height: 24 }} contentFit="contain" /></Animated.View>;
  } else {
    marca = <Animated.View style={[e.cuadro, elegido && e.elegido, crece]}><Ionicons name={iconoLugar(lugar)} size={16} color={color.papel} /></Animated.View>;
  }
  return (
    <Animated.View style={[{ position: 'absolute', ...centro, zIndex: elegido ? 2 : chico ? 0 : 1 }, estilo]} pointerEvents="box-none">
      <GestureDetector gesture={tomar}>
        <Animated.View style={[e.marcador, { top: -medio }, levantado]} collapsable={false}>
          <Pressable accessibilityRole="button" accessibilityLabel={lugar.nombre} accessibilityHint={onMover ? 'Mantén presionado para arrastrarlo' : undefined} accessibilityState={{ selected: elegido }} disabled={!onPress} onPress={onPress} hitSlop={chico ? 18 : 12} style={{ alignItems: 'center' }}>
            {marca}
            {elegido && !chico ? <Animated.Text entering={FadeIn.duration(160)} style={e.rotulo} numberOfLines={2}>{lugar.nombre}</Animated.Text> : null}
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

/**
 * Sendero sin suavizar: la línea y cada punto grabado, para revisar dónde brincó el GPS.
 * Se dibuja en las unidades del mapa, así que engrosa al acercar.
 */
/**
 * `k`: acercamiento ya asentado. Arriba de K_INICIAL el grosor se mantiene igual en pantalla (si no,
 * al acercar mucho las líneas se vuelven franjas).
 */
function Trazo({ puntos, vivo, publicado, k }: { puntos: Punto[]; vivo?: boolean; publicado?: boolean; k: number }) {
  const f = Math.min(1, K_INICIAL / k);
  const d = useMemo(() => {
    if (!puntos.length) return null;
    const ps = puntos.map(proyectar);
    const m = 4;
    const x0 = Math.min(...ps.map((p) => p.x)) - m, y0 = Math.min(...ps.map((p) => p.y)) - m;
    const w = Math.max(...ps.map((p) => p.x)) + m - x0, h = Math.max(...ps.map((p) => p.y)) + m - y0;
    const rel = ps.map((p) => ({ x: p.x - x0, y: p.y - y0 }));
    return { x0, y0, w, h, rel, linea: rel.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('') };
  }, [puntos]);
  if (!d) return null;
  const ultimo = d.rel[d.rel.length - 1];
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: d.x0, top: d.y0, width: d.w, height: d.h }}>
      <Svg width={d.w} height={d.h}>
        {publicado ? (
          // Sendero publicado (ya suavizado): línea punteada clara, sin puntos.
          <Path d={d.linea} stroke="#FFF8E1" strokeOpacity={0.95} strokeWidth={1.1 * f} strokeDasharray={`${2.2 * f} ${1.6 * f}`} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ) : null}
        {publicado ? null : <Path d={d.linea} stroke={vivo ? '#FFD54A' : '#FFF3C4'} strokeWidth={0.7 * f} strokeLinejoin="round" strokeLinecap="round" fill="none" />}
        {publicado ? null : d.rel.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={0.75 * f} fill="#FFFFFF" stroke="#3A2E00" strokeWidth={0.25 * f} />)}
        {vivo ? <Circle cx={ultimo.x} cy={ultimo.y} r={1.4 * f} fill="#E2462F" stroke="#FFFFFF" strokeWidth={0.4 * f} /> : null}
      </Svg>
    </View>
  );
}

const VERDE_FLORA = '#2E9E5B';
const AMBAR_INTERES = '#E39A2D';
const ROJO_RIESGO = '#E2462F';
/** Radio de cada punto de riesgo y distancia hasta la que dos puntos se unen en una franja. */
const RIESGO_RADIO = 5 * UNIDADES_POR_METRO;
const RIESGO_UNIR = 30 * UNIDADES_POR_METRO;
/**
 * Capas de la mancha, de la más ancha a la más angosta. Muchas capas tenues y separadas por poco hacen
 * una orilla muy suave (el rojo se desvanece poco a poco hasta 2.6 veces el radio).
 */
const CAPAS = Array.from({ length: 16 }, (_, i) => 2.6 - (i / 15) * 2.35);
const OPACIDAD_CAPA = 0.06;

/**
 * Zonas de riesgo: cada punto es un círculo y los puntos cercanos se unen con trazos de punta
 * redonda. Cada capa se pinta opaca y luego se le baja la opacidad completa, así lo que se
 * enciman no se oscurece y una fila de puntos se ve como una sola franja difuminada.
 */
function ZonasRiesgo({ lugares }: { lugares: Lugar[] }) {
  const dibujo = useMemo(() => {
    const ps = lugares.filter((l) => l.tipo === 'riesgo').map((l) => proyectar(l.punto));
    if (!ps.length) return null;
    const m = RIESGO_RADIO * CAPAS[0] + 4;
    const x0 = Math.min(...ps.map((p) => p.x)) - m, y0 = Math.min(...ps.map((p) => p.y)) - m;
    const w = Math.max(...ps.map((p) => p.x)) + m - x0, h = Math.max(...ps.map((p) => p.y)) + m - y0;
    const tramos: string[] = [];
    ps.forEach((a, i) => ps.slice(i + 1).forEach((b) => {
      if (Math.hypot(a.x - b.x, a.y - b.y) <= RIESGO_UNIR) tramos.push(`M${(a.x - x0).toFixed(1)} ${(a.y - y0).toFixed(1)}L${(b.x - x0).toFixed(1)} ${(b.y - y0).toFixed(1)}`);
    }));
    return { x0, y0, w, h, ps: ps.map((p) => ({ x: p.x - x0, y: p.y - y0 })), d: tramos.join('') };
  }, [lugares]);
  if (!dibujo) return null;
  const { x0, y0, w, h, ps, d } = dibujo;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x0, top: y0, width: w, height: h }}>
      {CAPAS.map((f) => (
        <View key={f} needsOffscreenAlphaCompositing style={[StyleSheet.absoluteFill, { opacity: OPACIDAD_CAPA }]}>
          <Svg width={w} height={h}>
            {d ? <Path d={d} stroke={ROJO_RIESGO} strokeWidth={RIESGO_RADIO * f * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
            {ps.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={RIESGO_RADIO * f} fill={ROJO_RIESGO} />)}
          </Svg>
        </View>
      ))}
    </View>
  );
}

export function BotonMapa({ icono, etiqueta, onPress, activo }: { icono: 'add' | 'remove' | 'locate' | 'locate-outline'; etiqueta: string; onPress: () => void; activo?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} hitSlop={4} style={({ pressed }) => [e.control, activo && { backgroundColor: color.cielo }, pressed && { opacity: 0.75 }]}>
      <Ionicons name={icono} size={21} color={color.hoja} />
    </Pressable>
  );
}


const e = StyleSheet.create({
  marco: { flex: 1, overflow: 'hidden', backgroundColor: '#5B6B57' },
  controles: { position: 'absolute', right: 16, gap: 8 },
  control: { width: 44, height: 44, borderRadius: 16, backgroundColor: color.hielo, alignItems: 'center', justifyContent: 'center', ...sombra },
  margen: { position: 'absolute', backgroundColor: 'rgba(28,110,190,0.2)' },
  punto: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#1C6EBE', borderWidth: 3, borderColor: '#FFFFFF', boxShadow: '0px 1px 4px rgba(0,0,0,0.35)' },
  marcador: { position: 'absolute', left: -60, width: 120, alignItems: 'center', gap: 3 },
  cuadro: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: color.hoja, borderWidth: 2, borderColor: color.papel, boxShadow: '0px 2px 6px rgba(0,0,0,0.3)' },
  cuadroLogo: { backgroundColor: color.papel, borderColor: color.papel },
  puntito: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.2, borderColor: color.papel, boxShadow: '0px 1px 2px rgba(0,0,0,0.45)' },
  puntitoElegido: { borderColor: color.cielo },
  elegido: { borderColor: color.cielo, borderWidth: 3 },
  rotulo: { paddingHorizontal: 4, fontSize: 13, lineHeight: 17, fontWeight: '700', textAlign: 'center', color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.75)', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  rotuloAncho: { width: 180 },
  rotuloCruce: { marginTop: 4, color: '#FFE08A' },
  cruce: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFC93C', borderWidth: 2, borderColor: '#FFFFFF' },
  oceano: { fontSize: 14, letterSpacing: 3, fontWeight: '500', color: 'rgba(255,255,255,0.85)', textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 3 },
});
