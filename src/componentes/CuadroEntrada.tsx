import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useIdioma } from '../idioma/IdiomaContexto';
import { useEntradaTraducida } from '../lib/traduccion';
import { color, letra, radio } from '../lib/tema';
import { fechaLarga } from '../lib/texto';
import type { Entrada } from '../lib/tipos';
import { FotoBlog } from './FotoBlog';
import { Degradado } from './Portada';
import { entrada as aparecer, Tocable } from './ui';

/**
 * Entrada del blog. Normal: foto con el título encima. `compacta`: tarjeta tonal de media anchura,
 * con la foto arriba y el texto abajo, para Inicio.
 */
export function CuadroEntrada({ entrada, grande = false, alto, compacta, i = 0 }: { entrada: Entrada; grande?: boolean; alto?: number; compacta?: boolean; i?: number }) {
  const { t, idioma } = useIdioma();
  // Las tarjetas muestran el título en el idioma de la persona en cuanto está traducido.
  const titulo = useEntradaTraducida(entrada, idioma, false).entrada?.titulo ?? entrada.titulo;
  const abrir = () => router.push({ pathname: '/entrada/[id]', params: { id: entrada.id } });
  if (compacta) {
    return (
      <Tocable entering={aparecer(i)} accessibilityRole="button" onPress={abrir} style={e.compacta}>
        <FotoBlog url={entrada.imagen} style={e.fotoCompacta} ajuste="cover" respaldo />
        <View style={e.textoCompacto}>
          <Text style={e.fechaCompacta}>{fechaLarga(entrada.fecha, t)}</Text>
          <Text style={e.tituloCompacto} numberOfLines={3}>{titulo}</Text>
        </View>
      </Tocable>
    );
  }
  return (
    <Tocable entering={aparecer(i)} accessibilityRole="button" onPress={abrir} style={[e.cuadro, { height: alto ?? (grande ? 400 : 210) }]}>
      <FotoBlog url={entrada.imagen} style={StyleSheet.absoluteFill} ajuste="cover" respaldo />
      <Degradado tono="#04261C" fuerza={0.9} desde={0.2} />
      <View style={e.texto}>
        <Text style={e.fecha}>{fechaLarga(entrada.fecha, t)}</Text>
        <Text style={[e.titulo, grande && { fontSize: 32, lineHeight: 38 }]} numberOfLines={3}>{titulo}</Text>
      </View>
    </Tocable>
  );
}

const e = StyleSheet.create({
  cuadro: { justifyContent: 'flex-end', overflow: 'hidden', borderRadius: radio, backgroundColor: color.salvia },
  compacta: { flexBasis: '46%', flexGrow: 1, borderRadius: radio, overflow: 'hidden', backgroundColor: color.hielo },
  fotoCompacta: { height: 116, backgroundColor: color.salvia },
  textoCompacto: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 14, gap: 2 },
  fechaCompacta: { fontSize: 12, lineHeight: 16, color: color.tenue },
  tituloCompacto: { fontSize: 16, lineHeight: 21, fontFamily: letra.medio, color: color.tinta },
  texto: { padding: 20, paddingBottom: 16, gap: 2 },
  fecha: { fontSize: 14, lineHeight: 20, color: color.papel },
  titulo: { fontSize: 24, lineHeight: 29, fontFamily: letra.medio, color: color.papel },
});
