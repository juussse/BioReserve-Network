import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, PropsWithChildren } from 'react';
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { color, letra, radio, sombra } from '../lib/tema';

export type Icono = ComponentProps<typeof Ionicons>['name'];

const PressableAnimado = Animated.createAnimatedComponent(Pressable);

/** Se encoge un poco al tocarlo, como los botones de iOS y Android. */
export function Tocable({ style, children, ...p }: ComponentProps<typeof Pressable> & { style?: StyleProp<ViewStyle> }) {
  const escala = useSharedValue(1);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: escala.get() }] }));
  return (
    <PressableAnimado {...p} style={[style, estilo]}
      onPressIn={(ev) => { escala.set(withTiming(0.97, { duration: 90 })); p.onPressIn?.(ev); }}
      onPressOut={(ev) => { escala.set(withTiming(1, { duration: 160 })); p.onPressOut?.(ev); }}>
      {children}
    </PressableAnimado>
  );
}

/** `normal`: celeste, para la acción principal. `contorno`: como el botón DONATE de la página. */
export function Boton({ texto, icono, onPress, tipo = 'normal' }: { texto: string; icono?: Icono; onPress: () => void; tipo?: 'normal' | 'contorno' }) {
  const contorno = tipo === 'contorno';
  const tinta = contorno ? color.hoja : color.bosque;
  return (
    <Tocable accessibilityRole="button" onPress={onPress} style={[e.boton, contorno && e.contorno]}>
      {icono ? <Ionicons name={icono} size={18} color={tinta} /> : null}
      <Text style={[e.botonTexto, { color: tinta }, contorno && e.contornoTexto]}>{texto}</Text>
      {contorno ? <Ionicons name="chevron-forward" size={16} color={tinta} /> : null}
    </Tocable>
  );
}

/** Tarjeta blanca con sombra suave. */
export function Tarjeta({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[e.tarjeta, style]}>{children}</View>;
}

export function Punto({ texto }: { texto: string }) {
  return (
    <View style={e.punto}>
      <Ionicons name="checkmark" size={20} color={color.hoja} />
      <Text style={e.puntoTexto}>{texto}</Text>
    </View>
  );
}

/** Botones de una sola elección, para filtrar o cambiar de vista. */
export function Filtros<T extends string>({ opciones, valor, onCambio, partes }: { opciones: [T, string][]; valor: T; onCambio: (v: T) => void; /** Reparte todo el ancho. */ partes?: boolean }) {
  return (
    <View style={[e.filtros, partes && { flexWrap: 'nowrap', gap: 0 }]} accessibilityRole="tablist">
      {opciones.map(([id, texto]) => (
        <Pressable key={id} hitSlop={{ top: 4, bottom: 4 }} accessibilityRole="tab" accessibilityState={{ selected: id === valor }} onPress={() => onCambio(id)} style={[e.filtro, partes && { flex: 1 }, id === valor && { backgroundColor: color.cielo }]}>
          <Text style={[e.filtroTexto, id === valor && { fontWeight: '700' }]}>{texto}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Renglón con ícono, título y nota; con `onPress` lleva flecha. */
export function Renglon({ icono, titulo, nota, onPress }: { icono: Icono; titulo: string; nota?: string; onPress?: () => void }) {
  const cuerpo = (
    <>
      <Ionicons name={icono} size={24} color={color.hoja} />
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={e.renglonTitulo}>{titulo}</Text>
        {nota ? <Text style={e.renglonNota}>{nota}</Text> : null}
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={color.hoja} /> : null}
    </>
  );
  return onPress
    ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [e.renglon, pressed && { backgroundColor: color.salvia }]}>{cuerpo}</Pressable>
    : <View style={e.renglon}>{cuerpo}</View>;
}

export function Aviso({ icono, texto, accion }: { icono: Icono; texto: string; accion?: { texto: string; onPress: () => void } }) {
  return (
    <View style={e.aviso} accessibilityLiveRegion="polite">
      <Ionicons name={icono} size={20} color={color.bosque} />
      <Text style={e.avisoTexto}>{texto}</Text>
      {accion ? (
        <Pressable accessibilityRole="button" onPress={accion.onPress} hitSlop={12}>
          <Text style={e.avisoAccion}>{accion.texto}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  boton: { minHeight: 44, borderRadius: radio, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: color.cielo },
  contorno: { backgroundColor: color.hielo, borderWidth: 1, borderColor: color.borde },
  botonTexto: { flexShrink: 1, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  contornoTexto: { fontSize: 14, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
  tarjeta: { padding: 18, gap: 12, backgroundColor: color.papel, ...sombra },
  punto: { flexDirection: 'row', gap: 12 },
  puntoTexto: { flex: 1, fontSize: 16, lineHeight: 23, color: color.tinta },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filtro: { minHeight: 38, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.papel, ...sombra },
  filtroTexto: { fontSize: 14, fontWeight: '500', textAlign: 'center', color: color.bosque },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.linea },
  renglonTitulo: { fontSize: 17, lineHeight: 22, fontFamily: letra.medio, color: color.bosque },
  renglonNota: { fontSize: 15, lineHeight: 20, color: color.tenue },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.aviso, borderRadius: radio, padding: 14 },
  avisoTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: color.tinta },
  avisoAccion: { fontSize: 15, fontWeight: '700', color: color.bosque, textDecorationLine: 'underline' },
});
