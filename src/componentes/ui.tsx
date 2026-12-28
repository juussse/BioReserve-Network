import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, PropsWithChildren } from 'react';
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { color, letra, radio, sombra } from '../lib/tema';

export type Icono = ComponentProps<typeof Ionicons>['name'];

/** `normal`: celeste, para la acción principal. `contorno`: como el botón DONATE de la página. */
export function Boton({ texto, icono, onPress, tipo = 'normal' }: { texto: string; icono?: Icono; onPress: () => void; tipo?: 'normal' | 'contorno' }) {
  const contorno = tipo === 'contorno';
  const tinta = contorno ? color.hoja : color.bosque;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [e.boton, contorno && e.contorno, pressed && e.presionado]}>
      {icono ? <Ionicons name={icono} size={20} color={tinta} /> : null}
      <Text style={[e.botonTexto, { color: tinta }, contorno && e.contornoTexto]}>{texto}</Text>
      {contorno ? <Ionicons name="chevron-forward" size={18} color={tinta} /> : null}
    </Pressable>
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
        <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: id === valor }} onPress={() => onCambio(id)} style={[e.filtro, partes && { flex: 1 }, id === valor && { backgroundColor: color.cielo }]}>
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
      <Ionicons name={icono} size={26} color={color.hoja} />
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
  boton: { minHeight: 52, borderRadius: radio, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: color.cielo },
  contorno: { backgroundColor: color.hielo, borderWidth: 1.5, borderColor: color.borde },
  presionado: { opacity: 0.8 },
  botonTexto: { flexShrink: 1, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  contornoTexto: { fontWeight: '600', letterSpacing: 1.5, textTransform: 'uppercase' },
  tarjeta: { padding: 18, gap: 12, backgroundColor: color.papel, ...sombra },
  punto: { flexDirection: 'row', gap: 12 },
  puntoTexto: { flex: 1, fontSize: 16, lineHeight: 23, color: color.tinta },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filtro: { minHeight: 46, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.papel, ...sombra },
  filtroTexto: { fontSize: 15, fontWeight: '500', textAlign: 'center', color: color.bosque },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.linea },
  renglonTitulo: { fontSize: 18, lineHeight: 23, fontFamily: letra.medio, color: color.bosque },
  renglonNota: { fontSize: 15, lineHeight: 20, color: color.tenue },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.aviso, borderRadius: radio, padding: 14 },
  avisoTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: color.tinta },
  avisoAccion: { fontSize: 15, fontWeight: '700', color: color.bosque, textDecorationLine: 'underline' },
});
