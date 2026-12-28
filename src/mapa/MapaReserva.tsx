import Ionicons from '@expo/vector-icons/Ionicons';
import { memo, type ReactNode, useEffect, useImperativeHandle, useMemo, useState, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as TextoSvg } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import base from '../contenido/mapaBase.json';
import { useTextos } from '../idioma/IdiomaContexto';
import { color } from '../lib/tema';
import { camino, proyectar, type Punto, UNIDADES_POR_METRO } from './geo';
import type { Lugar, Ruta } from './recorridos';

export type Ubicacion = { punto: Punto; precision: number };
export type MandoMapa = { centrar: (p: Punto) => void; encuadrar: (tramos: Punto[][]) => void };
type Vista = { x: number; y: number; k: number };

const CENTRO = proyectar([-97.5104, 15.9668]);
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
      <Path d={FONDO.vegetacion} fill="#A9C79A" fillRule="evenodd" />
      <Path d={FONDO.playa} fill="#F6E3B4" />
      <Path d={FONDO.mar} fill="#8EC5DE" />
      <Path d={FONDO.caminos} stroke="#B9AD93" strokeWidth={5.5 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={FONDO.carretera} stroke="#B9AD93" strokeWidth={9 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={FONDO.caminos} stroke="#FFFFFF" strokeWidth={3.5 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={FONDO.carretera} stroke="#FFFFFF" strokeWidth={6.5 / k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <TextoSvg fontFamily={LETRA} x={OCEANO.x} y={OCEANO.y} fontSize={15 / k} fill="#24566B" textAnchor="middle" letterSpacing={2 / k}>{mapa.oceano}</TextoSvg>
      {k > 0.55 ? <TextoSvg fontFamily={LETRA} x={ROTULO_CARRETERA.x} y={ROTULO_CARRETERA.y} fontSize={12 / k} fill={color.tenue} textAnchor="middle" rotation={17.5} originX={ROTULO_CARRETERA.x} originY={ROTULO_CARRETERA.y - 12 / k}>{mapa.carretera}</TextoSvg> : null}
    </>
  );
});

type Props = {
  rutas?: Ruta[]; lugares?: Lugar[]; borradores?: { rutas: Ruta[]; lugares: Lugar[] };
  /** Recorrido que se está grabando. */
  enCurso?: Punto[][];
  ubicacion?: Ubicacion | null; elegida?: string | null; onElegir?: (id: string) => void;
  mando?: Ref<MandoMapa>; children?: ReactNode; zoomInicial?: number;
};

const COLOR_LUGAR = (l: Lugar) => (l.tipo === 'peligro' ? '#C2412D' : color.bosque);

export function MapaReserva({ rutas = [], lugares = [], borradores, enCurso, ubicacion, elegida, onElegir, mando, children, zoomInicial }: Props) {
  const t = useTextos();
  const [marco, setMarco] = useState({ ancho: 0, alto: 0 });
  const [dibujo, setDibujo] = useState<Vista>({ ...CENTRO, k: zoomInicial ?? 0.62 });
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
    encuadrar: (tramos) => {
      const xy = tramos.flat().map(proyectar);
      if (!xy.length || !marco.ancho) return;
      const xs = xy.map((p) => p.x), ys = xy.map((p) => p.y);
      const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      mover({ x: (a + b) / 2, y: (c + d) / 2, k: Math.min(3, (marco.ancho * 0.75) / Math.max(20, b - a), (marco.alto * 0.6) / Math.max(20, d - c)) });
    },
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

  const lineas = useMemo(() => [
    ...rutas.map((r) => ({ id: r.id, d: r.tramos.map((t) => camino(t)).join(''), borrador: false })),
    ...(borradores?.rutas ?? []).map((r) => ({ id: r.id, d: r.tramos.map((t) => camino(t)).join(''), borrador: true })),
  ], [rutas, borradores]);
  const curso = useMemo(() => (enCurso ?? []).map((t) => camino(t)).join(''), [enCurso]);

  const w = marco.ancho * EXCESO, h = marco.alto * EXCESO, z = dibujo.k;
  return (
    <View style={e.marco} onLayout={(ev) => { const { width, height } = ev.nativeEvent.layout; setMarco({ ancho: width, alto: height }); }}>
      <GestureDetector gesture={gesto}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          {marco.ancho ? (
            <Animated.View style={[{ position: 'absolute', left: (marco.ancho - w) / 2, top: (marco.alto - h) / 2, width: w, height: h }, estiloMapa]}>
              <Svg width={w} height={h} viewBox={`${dibujo.x - w / 2 / z} ${dibujo.y - h / 2 / z} ${w / z} ${h / z}`} accessibilityLabel={t.mapa.descripcion}>
                <Fondo k={z} />
                {lineas.map((l) => {
                  const activa = l.id === elegida;
                  return (
                    <G key={l.id} onPress={onElegir ? () => onElegir(l.id) : undefined}>
                      <Path d={l.d} stroke="#FFFFFF" strokeWidth={(activa ? 10 : 7) / z} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      <Path d={l.d} stroke={activa ? '#D9480F' : color.hoja} strokeWidth={(activa ? 6 : 4) / z} strokeDasharray={l.borrador ? `${9 / z} ${7 / z}` : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </G>
                  );
                })}
                {curso ? <Path d={curso} stroke="#D9480F" strokeWidth={6 / z} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
                {[...lugares, ...(borradores?.lugares ?? [])].map((l) => {
                  const p = proyectar(l.punto);
                  return (
                    <G key={l.id}>
                      <Circle cx={p.x} cy={p.y} r={8 / z} fill={COLOR_LUGAR(l)} stroke="#FFFFFF" strokeWidth={2.5 / z} />
                      <TextoSvg fontFamily={LETRA} x={p.x} y={p.y - 15 / z} fontSize={14 / z} fontWeight="700" textAnchor="middle" stroke="#FFFFFF" strokeWidth={4 / z} strokeLinejoin="round">{l.nombre}</TextoSvg>
                      <TextoSvg fontFamily={LETRA} x={p.x} y={p.y - 15 / z} fontSize={14 / z} fontWeight="700" textAnchor="middle" fill={COLOR_LUGAR(l)}>{l.nombre}</TextoSvg>
                    </G>
                  );
                })}
              </Svg>
            </Animated.View>
          ) : null}
          {aqui ? (
            <Animated.View pointerEvents="none" accessibilityLabel={t.mapa.aqui} style={[{ position: 'absolute', left: marco.ancho / 2, top: marco.alto / 2 }, estiloPunto]}>
              <Animated.View style={[e.margen, estiloMargen]} />
              <View style={e.punto} />
            </Animated.View>
          ) : null}
        </View>
      </GestureDetector>
      <View style={e.controles} pointerEvents="box-none">
        {children}
        <BotonMapa icono="add" etiqueta={t.mapa.acercar} onPress={() => mover({ x: x.get(), y: y.get(), k: k.get() * 1.7 })} />
        <BotonMapa icono="remove" etiqueta={t.mapa.alejar} onPress={() => mover({ x: x.get(), y: y.get(), k: k.get() / 1.7 })} />
      </View>
    </View>
  );
}

export function BotonMapa({ icono, etiqueta, onPress, activo }: { icono: 'add' | 'remove' | 'locate' | 'locate-outline'; etiqueta: string; onPress: () => void; activo?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} style={({ pressed }) => [e.control, activo && { backgroundColor: color.bosque }, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icono} size={24} color={activo ? color.papel : color.bosque} />
    </Pressable>
  );
}

const e = StyleSheet.create({
  marco: { flex: 1, overflow: 'hidden', backgroundColor: '#E9EBD6' },
  controles: { position: 'absolute', right: 14, top: 14, gap: 10 },
  control: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.papel, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.linea },
  margen: { position: 'absolute', backgroundColor: 'rgba(28,110,190,0.18)' },
  punto: { position: 'absolute', left: -10, top: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: '#1C6EBE', borderWidth: 3, borderColor: '#FFFFFF' },
});
