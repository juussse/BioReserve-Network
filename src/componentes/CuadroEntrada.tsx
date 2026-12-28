import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra } from '../lib/tema';
import { fechaLarga } from '../lib/texto';
import type { Entrada } from '../lib/tipos';
import { FotoBlog } from './FotoBlog';
import { Degradado } from './Portada';
import { Tocable } from './ui';

/** Entrada del blog como foto a todo lo ancho con el título encima. */
export function CuadroEntrada({ entrada, grande, alto }: { entrada: Entrada; grande: boolean; alto?: number }) {
  const t = useTextos();
  return (
    <Tocable accessibilityRole="button" onPress={() => router.push({ pathname: '/entrada/[id]', params: { id: entrada.id } })} style={[e.cuadro, { height: alto ?? (grande ? 400 : 210) }]}>
      <FotoBlog url={entrada.imagen} style={StyleSheet.absoluteFill} ajuste="cover" respaldo />
      <Degradado tono="#04261C" fuerza={0.9} desde={0.2} />
      <View style={e.texto}>
        <Text style={e.fecha}>{fechaLarga(entrada.fecha, t)}</Text>
        <Text style={[e.titulo, grande && { fontSize: 32, lineHeight: 38 }]} numberOfLines={3}>{entrada.titulo}</Text>
      </View>
    </Tocable>
  );
}

const e = StyleSheet.create({
  cuadro: { justifyContent: 'flex-end', overflow: 'hidden', backgroundColor: color.salvia },
  texto: { padding: 20, paddingBottom: 16, gap: 2 },
  fecha: { fontSize: 14, lineHeight: 20, color: color.papel },
  titulo: { fontSize: 24, lineHeight: 29, fontFamily: letra.medio, color: color.papel },
});
