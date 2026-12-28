import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { color, radio } from '../lib/tema';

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
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.aviso, borderRadius: radio, padding: 14 },
  avisoTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: color.tinta },
  avisoAccion: { fontSize: 15, fontWeight: '700', color: color.bosque, textDecorationLine: 'underline' },
});
