import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { memo, type ReactNode, type Ref, useImperativeHandle, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { FadeIn, type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { FOTOS } from '../contenido/fotos';
import { buscarEspecie } from '../especies/catalogo';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, sombra } from '../lib/tema';
import { proyectar, type Punto, UNIDADES_POR_METRO } from './geo';
import { ICONOS_LUGAR, type Lugar } from './lugares';
import { ALTO, ANCHO, GENERAL, TESELA, TESELAS } from './teselas';

/** rumbo: hacia dónde mira el teléfono, en grados desde el norte (null si no hay brújula). */
export type Ubicacion = { punto: Punto; precision: number; rumbo?: number | null };
export type MandoMapa = { centrar: (p: Punto) => void };
type Vista = { x: number; y: number; k: number };

/** Las cabañas y los baños, al abrir el mapa. */
const CENTRO = proyectar([-97.51006, 15.96715]);
const K_INICIAL = 2.4;
const OCEANO = proyectar([-97.5128, 15.9636]);
const K_MAX = 3.5;
/** Por debajo de este acercamiento basta la imagen general. */
const K_DETALLE = 0.6;

/**
 * El mapa es una imagen fija dividida en teselas que solo se mueve y escala en la capa gráfica:
 * nada se vuelve a dibujar al arrastrar, así que no parpadea. Las teselas nítidas aparecen
 * sobre la imagen general cuando se acerca la vista.
 */
const Imagen = memo(function Imagen({ vista, marco }: { vista: Vista; marco: { ancho: number; alto: number } }) {
  const visibles = useMemo(() => {
    if (vista.k < K_DETALLE || !marco.ancho) return [];
    const mx = marco.ancho / 2 / vista.k + TESELA / 2, my = marco.alto / 2 / vista.k + TESELA / 2;
    return TESELAS.filter(({ fila, col }) => {
      const x = col * TESELA, y = fila * TESELA;
      return x + TESELA > vista.x - mx && x < vista.x + mx && y + TESELA > vista.y - my && y < vista.y + my;
    });
  }, [vista, marco]);
  return (
    <>
      <Image source={GENERAL} style={{ position: 'absolute', left: 0, top: 0, width: ANCHO, height: ALTO }} contentFit="fill" allowDownscaling={false} accessible={false} />
      {visibles.map((t) => (
        <Image key={`${t.fila}-${t.col}`} source={t.fuente} transition={180} allowDownscaling={false} contentFit="fill" accessible={false}
          style={{ position: 'absolute', left: t.col * TESELA, top: t.fila * TESELA, width: TESELA, height: TESELA }} />
      ))}
    </>
  );
});

type Props = {
  lugares?: Lugar[]; ubicacion?: Ubicacion | null; elegido?: string | null; onElegir?: (id: string) => void;
  mando?: Ref<MandoMapa>; children?: ReactNode;
  /** Espacio que ocupan otros elementos arriba del mapa. */
  arriba?: number;
};

export function MapaReserva({ lugares = [], ubicacion, elegido, onElegir, mando, children, arriba = 14 }: Props) {
  const t = useTextos();
  const [marco, setMarco] = useState({ ancho: 0, alto: 0 });
  const [vista, setVista] = useState<Vista>({ ...CENTRO, k: K_INICIAL });
  const x = useSharedValue(CENTRO.x);
  const y = useSharedValue(CENTRO.y);
  const k = useSharedValue(K_INICIAL);
  const mw = useSharedValue(0);
  const mh = useSharedValue(0);

  /** Mantiene el mapa llenando la pantalla: no se ve nada fuera de sus bordes. */
  const ajustar = (v: Vista): Vista => {
    'worklet';
    const kk = Math.min(K_MAX, Math.max(Math.max(mw.get() / ANCHO, mh.get() / ALTO), v.k));
    const hx = mw.get() / 2 / kk, hy = mh.get() / 2 / kk;
    return { k: kk, x: Math.min(ANCHO - hx, Math.max(hx, v.x)), y: Math.min(ALTO - hy, Math.max(hy, v.y)) };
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

  useImperativeHandle(mando, () => ({ centrar: (p) => mover({ ...proyectar(p), k: Math.max(1.6, k.get()) }) }));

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
      { translateX: mw.get() / 2 - ANCHO / 2 - (x.get() - ANCHO / 2) * k.get() },
      { translateY: mh.get() / 2 - ALTO / 2 - (y.get() - ALTO / 2) * k.get() },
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
          <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: ANCHO, height: ALTO }, estiloMapa]}>
            <Imagen vista={vista} marco={marco} />
          </Animated.View>
          {marco.ancho ? (
            <>
              <Fijo p={OCEANO} x={x} y={y} k={k} centro={centro}><Text style={e.oceano}>{t.mapa.oceano}</Text></Fijo>
              {aqui ? (
                <Fijo p={aqui} x={x} y={y} k={k} centro={centro} etiqueta={t.mapa.aqui}>
                  <Margen radio={margen} k={k} />
                  {ubicacion?.rumbo != null ? <Haz rumbo={ubicacion.rumbo} /> : null}
                  <View style={e.punto} />
                </Fijo>
              ) : null}
              {lugares.map((l) => <Marcador key={l.id} lugar={l} x={x} y={y} k={k} centro={centro} elegido={l.id === elegido} onPress={onElegir ? () => onElegir(l.id) : undefined} />)}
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

/** Un punto del mapa. Conserva su tamaño al acercar o alejar. */
function Marcador({ lugar, x, y, k, centro, elegido, onPress }: Posicion & { lugar: Lugar; elegido: boolean; onPress?: () => void }) {
  const p = proyectar(lugar.punto);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: (p.x - x.get()) * k.get() }, { translateY: (p.y - y.get()) * k.get() }] }), [p.x, p.y]);
  const especie = buscarEspecie(lugar.especie);
  const foto = especie?.foto ? FOTOS[especie.foto] : null;
  const medio = foto ? 26 : 18;
  return (
    <Animated.View style={[{ position: 'absolute', ...centro, zIndex: elegido ? 1 : 0 }, estilo]} pointerEvents="box-none">
      <Pressable accessibilityRole="button" accessibilityLabel={lugar.nombre} accessibilityState={{ selected: elegido }} disabled={!onPress} onPress={onPress} hitSlop={8} style={[e.marcador, { top: -medio }]}>
        {foto
          ? <Image source={foto} contentPosition={especie?.encuadre} contentFit="cover" style={[e.pinFoto, elegido && e.elegido]} />
          : (
            <View style={[e.pin, { backgroundColor: lugar.tipo === 'peligro' ? '#9A2F22' : color.hoja }, elegido && e.elegido]}>
              <Ionicons name={ICONOS_LUGAR[lugar.tipo]} size={19} color={color.papel} />
            </View>
          )}
        {elegido ? <Animated.Text entering={FadeIn.duration(160)} style={e.rotulo} numberOfLines={2}>{lugar.nombre}</Animated.Text> : null}
      </Pressable>
    </Animated.View>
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
  pin: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.papel, boxShadow: '0px 2px 6px rgba(0,0,0,0.3)' },
  pinFoto: { width: 52, height: 52, borderRadius: 16, borderWidth: 2.5, borderColor: color.papel, boxShadow: '0px 2px 6px rgba(0,0,0,0.3)' },
  elegido: { borderColor: color.cielo, borderWidth: 3.5, transform: [{ scale: 1.08 }] },
  rotulo: { paddingHorizontal: 4, fontSize: 13, lineHeight: 17, fontWeight: '700', textAlign: 'center', color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.75)', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  oceano: { fontSize: 14, letterSpacing: 3, fontWeight: '500', color: 'rgba(255,255,255,0.85)', textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 3 },
});
