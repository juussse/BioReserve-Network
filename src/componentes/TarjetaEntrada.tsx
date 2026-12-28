import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTextos } from '../idioma/IdiomaContexto';
import { color, radio } from '../lib/tema';
import { fechaLarga } from '../lib/texto';
import type { Entrada } from '../lib/tipos';
import { FotoBlog } from './FotoBlog';

export function TarjetaEntrada({ entrada }: { entrada: Entrada }) {
  const t = useTextos();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/entrada/[id]', params: { id: entrada.id } })}
      style={({ pressed }) => [e.tarjeta, pressed && { opacity: 0.85 }]}>
      <FotoBlog url={entrada.imagen} style={e.foto} ajuste="cover" respaldo />
      <View style={e.texto}>
        <Text style={e.fecha}>{fechaLarga(entrada.fecha, t)}</Text>
        <Text style={e.titulo} numberOfLines={3}>{entrada.titulo}</Text>
        <Text style={e.resumen} numberOfLines={2}>{entrada.resumen}</Text>
      </View>
    </Pressable>
  );
}

const e = StyleSheet.create({
  tarjeta: { flexDirection: 'row', gap: 14, padding: 12, backgroundColor: color.papel, borderRadius: radio, borderWidth: 1, borderColor: color.linea },
  foto: { width: 96, height: 112, borderRadius: 8, backgroundColor: color.salvia },
  texto: { flex: 1, gap: 4 },
  fecha: { fontSize: 13, color: color.tenue },
  titulo: { fontSize: 17, lineHeight: 22, fontWeight: '700', color: color.tinta },
  resumen: { fontSize: 14, lineHeight: 20, color: color.tenue },
});
