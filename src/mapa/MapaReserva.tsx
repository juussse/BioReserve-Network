import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { memo, type ReactNode, type Ref, useEffect, useImperativeHandle, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path, Text as TextoSvg } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import base from '../contenido/mapaBase.json';
import { useTextos } from '../idioma/IdiomaContexto';
import { FOTOS } from '../contenido/fotos';
import { buscarEspecie } from '../especies/catalogo';
import { color, sombra } from '../lib/tema';
import { camino, proyectar, type Punto, UNIDADES_POR_METRO } from './geo';
import { ICONOS_LUGAR, type Lugar } from './lugares';

export type Ubicacion = { punto: Punto; precision: number };
export type MandoMapa = { centrar: (p: Punto) => void };
type Vista = { x: number; y: number; k: number };

const CENTRO = proyectar([-97.51, 15.9671]);
const ESQUINA = proyectar([base.limites.este, base.limites.sur]);
const LETRA = Platform.select({ web: 'system-ui, sans-serif', default: undefined });
const K_MIN = 0.28;
const K_MAX = 6;
/** El dibujo excede la pantalla para que arrastrar no muestre huecos. */
const EXCESO = 1.6;

const puntos = (l: number[][]) => l as Punto[];
const costa = puntos(base.costa);
const dunas = puntos(base.dunas);
const FONDO = {
  vegetacion: base.vegetacion.map((v) => v.map((a) => camino(puntos(a), true)).join('')).join(''),
  playa: camino([...dunas, ...[...costa].reverse()], true),
  mar: camino([...costa, [costa.at(-1)![0] + 0.05, costa.at(-1)![1]], [costa.at(-1)![0] + 0.05, 15.93], [costa[0][0] - 0.05, 15.93], [costa[0][0] - 0.05, costa[0][1]]], true),
  carretera: base.caminos.filter((c) => c.tipo === 'carretera').map((c) => camino(puntos(c.puntos))).join(''),
  caminos: base.caminos.filter((c) => c.tipo !== 'carretera').map((c) => camino(puntos(c.puntos))).join(''),
};
const OCEANO = proyectar([-97.5128, 15.9634]);
const ROTULO_CARRETERA = proyectar([-97.5071, 15.96705]);

const Fondo = memo(function Fondo({ k }: { k: number }) {
  const { mapa } = useTextos();
  return (
    <>
      <Path d={FONDO.vegetacion} fill="#C4DFBD" fillRule="evenodd" />
      <Path d={FONDO.playa} fill="#F8EDCF" />
      <Path d={FONDO.mar} fill="#BFE4F4" />
      <Path d={FONDO.caminos} stroke="#D3CCB6" strokeWidth={5.5 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={FONDO.carretera} stroke="#D3CCB6" strokeWidth={9 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={FONDO.caminos} stroke="#FFFFFF" strokeWidth={3.5 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={FONDO.carretera} stroke="#FFFFFF" strokeWidth={6.5 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <TextoSvg fontFamily={LETRA} x={OCEANO.x} y={OCEANO.y} fontSize={15 / k} fill="#24566B" textAnchor="middle" letterSpacing={2 / k}>{mapa.oceano}</TextoSvg>
      {k > 0.55 ? <TextoSvg fontFamily={LETRA} x={ROTULO_CARRETERA.x} y={ROTULO_CARRETERA.y} fontSize={12 / k} fill={color.tenue} textAnchor="middle" rotation={17.5} originX={ROTULO_CARRETERA.x} originY={ROTULO_CARRETERA.y - 12 / k}>{mapa.carretera}</TextoSvg> : null}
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
  const [dibujo, setDibujo] = useState<Vista>({ ...CENTRO, k: 1.3 });
  const x = useSharedValue(dibujo.x);
  const y = useSharedValue(dibujo.y);
  const k = useSharedValue(dibujo.k);

  const mover = (v: Vista) => {
    const n = { x: Math.min(ESQUINA.x, Math.max(0, v.x)), y: Math.min(ESQUINA.y, Math.max(0, v.y)), k: Math.min(K_MAX, Math.max(K_MIN, v.k)) };
    x.set(withTiming(n.x)); y.set(withTiming(n.y));
    k.set(withTiming(n.k, undefined, (fin) => { 'worklet'; if (fin) scheduleOnRN(setDibujo, n); }));
  };

  useImperativeHandle(mando, () => ({
    centrar: (p) => mover({ ...proyectar(p), k: Math.max(1.2, k.get()) }),
  }));

  const asentar = () => {
    'worklet';
    scheduleOnRN(setDibujo, { x: x.get(), y: y.get(), k: k.get() });
  };
  const limitar = (nx: number, ny: number) => {
    'worklet';
    x.set(Math.min(ESQUINA.x, Math.max(0, nx)));
    y.set(Math.min(ESQUINA.y, Math.max(0, ny)));
  };
  const arrastre = usePanGesture({
    onUpdate: (e) => { 'worklet'; limitar(x.get() - e.changeX / k.get(), y.get() - e.changeY / k.get()); },
    onDeactivate: asentar,
  });
  const pellizco = usePinchGesture({
    onUpdate: (e) => {
      'worklet';
      const antes = k.get();
      const n = Math.min(K_MAX, Math.max(K_MIN, antes * e.scaleChange));
      const r = 1 / antes - 1 / n;
      k.set(n);
      limitar(x.get() + (e.focalX - marco.ancho / 2) * r, y.get() + (e.focalY - marco.alto / 2) * r);
    },
    onDeactivate: asentar,
  });
  const gesto = useSimultaneousGestures(arrastre, pellizco);

  const estiloMapa = useAnimatedStyle(() => ({
    transform: [{ translateX: (dibujo.x - x.get()) * k.get() }, { translateY: (dibujo.y - y.get()) * k.get() }, { scale: k.get() / dibujo.k }],
  }), [dibujo]);

  const aqui = ubicacion ? proyectar(ubicacion.punto) : null;
  const ux = useSharedValue(0);
  const uy = useSharedValue(0);
  useEffect(() => { if (aqui) { ux.set(aqui.x); uy.set(aqui.y); } }, [aqui?.x, aqui?.y]); // eslint-disable-line react-hooks/exhaustive-deps
  const margen = Math.min(ubicacion?.precision ?? 0, 500) * UNIDADES_POR_METRO;
  const estiloPunto = useAnimatedStyle(() => ({
    transform: [{ translateX: (ux.get() - x.get()) * k.get() }, { translateY: (uy.get() - y.get()) * k.get() }],
  }));
  const estiloMargen = useAnimatedStyle(() => {
    const d = Math.max(24, margen * k.get() * 2);
    return { width: d, height: d, borderRadius: d / 2, left: -d / 2, top: -d / 2 };
  }, [margen]);

  const w = marco.ancho * EXCESO, h = marco.alto * EXCESO, z = dibujo.k;
  return (
    <View style={e.marco} onLayout={(ev) => { const { width, height } = ev.nativeEvent.layout; setMarco({ ancho: width, alto: height }); }}>
      <GestureDetector gesture={gesto}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          {marco.ancho ? (
            <Animated.View style={[{ position: 'absolute', left: (marco.ancho - w) / 2, top: (marco.alto - h) / 2, width: w, height: h }, estiloMapa]}>
              <Svg width={w} height={h} viewBox={`${dibujo.x - w / 2 / z} ${dibujo.y - h / 2 / z} ${w / z} ${h / z}`} accessibilityLabel={t.mapa.descripcion}>
                <Fondo k={z} />
              </Svg>
            </Animated.View>
          ) : null}
          {marco.ancho ? lugares.map((l) => <Marcador key={l.id} lugar={l} x={x} y={y} k={k} centro={{ left: marco.ancho / 2, top: marco.alto / 2 }} elegido={l.id === elegido} onPress={onElegir ? () => onElegir(l.id) : undefined} />) : null}
          {aqui ? (
            <Animated.View pointerEvents="none" accessibilityLabel={t.mapa.aqui} style={[{ position: 'absolute', left: marco.ancho / 2, top: marco.alto / 2 }, estiloPunto]}>
              <Animated.View style={[e.margen, estiloMargen]} />
              <View style={e.punto} />
            </Animated.View>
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

/** Un punto del mapa. Conserva su tamaño al acercar o alejar. */
function Marcador({ lugar, x, y, k, centro, elegido, onPress }: {
  lugar: Lugar; x: SharedValue<number>; y: SharedValue<number>; k: SharedValue<number>; centro: { left: number; top: number }; elegido: boolean; onPress?: () => void;
}) {
  const p = proyectar(lugar.punto);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: (p.x - x.get()) * k.get() }, { translateY: (p.y - y.get()) * k.get() }] }), [p.x, p.y]);
  const especie = buscarEspecie(lugar.especie);
  const foto = especie?.foto ? FOTOS[especie.foto] : null;
  const medio = foto ? 31 : 21;
  return (
    <Animated.View style={[{ position: 'absolute', ...centro, zIndex: elegido ? 1 : 0 }, estilo]} pointerEvents="box-none">
      <Pressable accessibilityRole="button" accessibilityLabel={lugar.nombre} accessibilityState={{ selected: elegido }} disabled={!onPress} onPress={onPress} style={[e.marcador, { top: -medio }]}>
        {foto
          ? <Image source={foto} contentPosition={especie?.encuadre} contentFit="cover" style={[e.pinFoto, elegido && { borderColor: color.cielo, borderWidth: 4 }]} />
          : (
            <View style={[e.pin, { backgroundColor: lugar.tipo === 'peligro' ? '#9A2F22' : color.bosque }, elegido && { borderColor: color.cielo, borderWidth: 4 }]}>
              <Ionicons name={ICONOS_LUGAR[lugar.tipo]} size={22} color={color.papel} />
            </View>
          )}
        <Text style={e.rotulo} numberOfLines={2}>{lugar.nombre}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function BotonMapa({ icono, etiqueta, onPress, activo }: { icono: 'add' | 'remove' | 'locate' | 'locate-outline'; etiqueta: string; onPress: () => void; activo?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} style={({ pressed }) => [e.control, activo && { backgroundColor: color.cielo }, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icono} size={24} color={color.bosque} />
    </Pressable>
  );
}

const e = StyleSheet.create({
  marco: { flex: 1, overflow: 'hidden', backgroundColor: '#F0F7E8' },
  controles: { position: 'absolute', right: 16, gap: 10 },
  control: { width: 48, height: 48, backgroundColor: color.papel, alignItems: 'center', justifyContent: 'center', ...sombra },
  marcador: { position: 'absolute', left: -60, width: 120, alignItems: 'center', gap: 3 },
  pin: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.papel },
  pinFoto: { width: 62, height: 62, borderWidth: 3, borderColor: color.papel },
  rotulo: { paddingHorizontal: 5, paddingVertical: 1, fontSize: 13, lineHeight: 17, fontWeight: '700', textAlign: 'center', color: color.bosque, backgroundColor: 'rgba(255,255,255,0.82)' },
  margen: { position: 'absolute', backgroundColor: 'rgba(28,110,190,0.18)' },
  punto: { position: 'absolute', left: -10, top: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: '#1C6EBE', borderWidth: 3, borderColor: '#FFFFFF' },
});
