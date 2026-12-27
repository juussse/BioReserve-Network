import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';

import { color, radio } from '../lib/tema';

export function Campo({ etiqueta, ...p }: TextInputProps & { etiqueta: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={e.etiqueta}>{etiqueta}</Text>
      <TextInput accessibilityLabel={etiqueta} placeholderTextColor={color.tenue} {...p} style={[e.campo, p.multiline && { minHeight: 96, textAlignVertical: 'top' }]} />
    </View>
  );
}

export function Opciones<T extends string>({ etiqueta, opciones, valor, onCambio }: { etiqueta: string; opciones: Record<T, string>; valor: T; onCambio: (v: T) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={e.etiqueta}>{etiqueta}</Text>
      <View style={e.opciones} accessibilityRole="radiogroup">
        {(Object.keys(opciones) as T[]).map((o) => (
          <Pressable key={o} accessibilityRole="radio" accessibilityState={{ checked: o === valor }} onPress={() => onCambio(o)} style={[e.opcion, o === valor && e.elegida]}>
            <Text style={[e.opcionTexto, o === valor && { color: color.papel }]}>{opciones[o]}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Acción que borra algo: pide un segundo toque para confirmar. */
export function BotonBorrar({ texto, confirmar, onPress }: { texto: string; confirmar: string; onPress: () => void }) {
  const [seguro, setSeguro] = useState(false);
  return (
    <Pressable accessibilityRole="button" onPress={() => (seguro ? onPress() : setSeguro(true))} style={[e.borrar, seguro && { backgroundColor: ROJO }]}>
      <Text style={[e.borrarTexto, seguro && { color: color.papel }]}>{seguro ? confirmar : texto}</Text>
    </Pressable>
  );
}

const ROJO = '#B3361F';
const e = StyleSheet.create({
  etiqueta: { fontSize: 15, fontWeight: '700', color: color.tinta },
  campo: { minHeight: 50, borderWidth: 1, borderColor: '#93A396', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: color.tinta, backgroundColor: color.papel },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcion: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: '#93A396', backgroundColor: color.papel },
  elegida: { backgroundColor: color.bosque, borderColor: color.bosque },
  opcionTexto: { fontSize: 16, color: color.tinta },
  borrar: { minHeight: 48, borderRadius: radio, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  borrarTexto: { fontSize: 16, fontWeight: '700', color: ROJO },
});
