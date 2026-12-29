import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentProps, type PropsWithChildren, useRef } from 'react';
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';

import { color, letra, radio, sombra } from '../lib/tema';

export type Icono = ComponentProps<typeof Ionicons>['name'];

const PressableAnimado = Animated.createAnimatedComponent(Pressable);

/**
 * Entrada suave: sube unos píxeles mientras aparece. Con `i`, cada elemento de una lista entra un
 * poco después del anterior. Reducir movimiento del sistema la apaga sola.
 */
export const entrada = (i = 0) => FadeInDown.delay(Math.min(i, 10) * 55).duration(380).easing(Easing.out(Easing.cubic));

export function Aparece({ i = 0, style, children }: PropsWithChildren<{ i?: number; style?: StyleProp<ViewStyle> }>) {
  return <Animated.View entering={entrada(i)} style={style}>{children}</Animated.View>;
}

/** Se encoge un poco al tocarlo, como los botones de iOS y Android. */
type Entrada = ComponentProps<typeof Animated.View>['entering'];
/** Más de estos puntos de movimiento y el toque se cancela. */
const ARRASTRE = 10;
export function Tocable({ style, children, entering, ...p }: ComponentProps<typeof Pressable> & { style?: StyleProp<ViewStyle>; entering?: Entrada }) {
  const escala = useSharedValue(1);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: escala.get() }] }));
  // Si el dedo se desliza (alguien intenta desplazar la pantalla), no cuenta como toque.
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const movido = useRef(false);
  return (
    <PressableAnimado {...p} entering={entering} style={[style, estilo]}
      onTouchStart={(ev) => { inicio.current = { x: ev.nativeEvent.pageX, y: ev.nativeEvent.pageY }; movido.current = false; p.onTouchStart?.(ev); }}
      onTouchMove={(ev) => {
        const o = inicio.current;
        if (o && !movido.current && Math.hypot(ev.nativeEvent.pageX - o.x, ev.nativeEvent.pageY - o.y) > ARRASTRE) {
          movido.current = true;
          escala.set(withTiming(1, { duration: 160 }));
        }
        p.onTouchMove?.(ev);
      }}
      onPress={(ev) => { if (!movido.current) p.onPress?.(ev); }}
      onPressIn={(ev) => { escala.set(withTiming(0.97, { duration: 90 })); p.onPressIn?.(ev); }}
      onPressOut={(ev) => { escala.set(withTiming(1, { duration: 160 })); p.onPressOut?.(ev); }}>
      {children}
    </PressableAnimado>
  );
}

/**
 * Botones de Material 3, en forma de píldora. `normal`: lleno, para la acción principal.
 * `tonal`: relleno verde claro. `contorno`: delineado. `claro`: blanco, sobre fotos.
 */
export function Boton({ texto, icono, onPress, tipo = 'normal' }: { texto: string; icono?: Icono; onPress: () => void; tipo?: 'normal' | 'tonal' | 'contorno' | 'claro' }) {
  const tinta = tipo === 'normal' ? color.enHoja : tipo === 'tonal' ? color.bosque : color.hoja;
  return (
    <Tocable entering={entrada(1)} accessibilityRole="button" onPress={onPress} style={[e.boton, e[tipo]]}>
      {icono ? <Ionicons name={icono} size={18} color={tinta} /> : null}
      <Text style={[e.botonTexto, { color: tinta }]}>{texto}</Text>
    </Tocable>
  );
}

/** Tarjeta tonal, sin sombra, como en Material 3. */
export function Tarjeta({ children, style, i = 0 }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; i?: number }>) {
  return <Animated.View entering={entrada(i)} style={[e.tarjeta, style]}>{children}</Animated.View>;
}

export function Punto({ texto }: { texto: string }) {
  return (
    <View style={e.punto}>
      <Ionicons name="checkmark" size={20} color={color.hoja} />
      <Text style={e.puntoTexto}>{texto}</Text>
    </View>
  );
}

/** Una sola elección. Con `partes`, botones segmentados que ocupan el ancho; si no, chips de filtro. */
export function Filtros<T extends string>({ opciones, valor, onCambio, partes }: { opciones: [T, string][]; valor: T; onCambio: (v: T) => void; /** Reparte todo el ancho. */ partes?: boolean }) {
  return (
    <View style={[e.filtros, partes && e.segmentos]} accessibilityRole="tablist">
      {opciones.map(([id, texto]) => (
        <Pressable key={id} hitSlop={{ top: 4, bottom: 4 }} accessibilityRole="tab" accessibilityState={{ selected: id === valor }} onPress={() => onCambio(id)}
          style={[partes ? e.segmento : e.filtro, partes && { flex: 1 }, partes && id !== opciones[opciones.length - 1][0] && e.segmentoBorde, id === valor && { backgroundColor: color.cielo, borderColor: partes ? color.borde : color.cielo }]}>
          {id === valor ? <Animated.View entering={ZoomIn.duration(160)}><Ionicons name="checkmark" size={16} color={color.bosque} /></Animated.View> : null}
          <Text style={e.filtroTexto}>{texto}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Renglón con ícono, título y nota; con `onPress` lleva flecha. */
export function Renglon({ icono, titulo, nota, onPress }: { icono: Icono; titulo: string; nota?: string; onPress?: () => void }) {
  const cuerpo = (
    <>
      <Ionicons name={icono} size={24} color={color.tenue} />
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={e.renglonTitulo}>{titulo}</Text>
        {nota ? <Text style={e.renglonNota}>{nota}</Text> : null}
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={color.tenue} /> : null}
    </>
  );
  return onPress
    ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [e.renglon, pressed && { backgroundColor: color.salvia }]}>{cuerpo}</Pressable>
    : <View style={e.renglon}>{cuerpo}</View>;
}

export function Aviso({ icono, texto, accion }: { icono: Icono; texto: string; accion?: { texto: string; onPress: () => void } }) {
  return (
    <Animated.View entering={entrada()} style={e.aviso} accessibilityLiveRegion="polite">
      <Ionicons name={icono} size={20} color={color.bosque} />
      <Text style={e.avisoTexto}>{texto}</Text>
      {accion ? (
        <Pressable accessibilityRole="button" onPress={accion.onPress} hitSlop={12}>
          <Text style={e.avisoAccion}>{accion.texto}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const e = StyleSheet.create({
  boton: { minHeight: 44, borderRadius: 22, paddingHorizontal: 24, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  normal: { backgroundColor: color.hoja },
  tonal: { backgroundColor: color.cielo },
  contorno: { borderWidth: 1, borderColor: color.borde },
  claro: { backgroundColor: color.papel, ...sombra },
  botonTexto: { flexShrink: 1, fontSize: 15, fontFamily: letra.medio, letterSpacing: 0.1, textAlign: 'center' },
  tarjeta: { padding: 18, gap: 12, borderRadius: radio, backgroundColor: color.hielo },
  punto: { flexDirection: 'row', gap: 12 },
  puntoTexto: { flex: 1, fontSize: 16, lineHeight: 23, color: color.tinta },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segmentos: { flexWrap: 'nowrap', gap: 0, borderWidth: 1, borderColor: color.borde, borderRadius: 20, overflow: 'hidden' },
  filtro: { minHeight: 32, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: color.borde, backgroundColor: color.fondo, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  segmento: { minHeight: 40, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  segmentoBorde: { borderRightWidth: 1, borderRightColor: color.borde },
  filtroTexto: { fontSize: 14, fontFamily: letra.medio, textAlign: 'center', color: color.bosque },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 56, paddingVertical: 10 },
  renglonTitulo: { fontSize: 16, lineHeight: 22, color: color.tinta },
  renglonNota: { fontSize: 14, lineHeight: 20, color: color.tenue },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.aviso, borderRadius: 12, padding: 14 },
  avisoTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: color.tinta },
  avisoAccion: { fontSize: 15, fontFamily: letra.medio, color: color.hoja },
});
