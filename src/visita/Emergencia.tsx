import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Aviso, Boton } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra, radio } from '../lib/tema';

/** Igual para huéspedes y visitantes. */
export function Emergencia() {
  const t = useTextos();
  return (
    <View style={e.caja}>
      <View style={e.fila}>
        <Ionicons name="medkit-outline" size={22} color="#B3361F" />
        <Text style={e.titulo} accessibilityRole="header">{t.emergencia.titulo}</Text>
      </View>
      <Text style={e.texto}>{t.emergencia.texto}</Text>
      <Boton icono="call" texto={t.emergencia.llamar} onPress={() => Linking.openURL('tel:911')} />
      <Aviso icono="time-outline" texto={`${t.porConfirmar} ${t.emergencia.pendiente}`} />
    </View>
  );
}

const e = StyleSheet.create({
  caja: { gap: 12, padding: 16, borderRadius: radio, borderWidth: 1, borderColor: '#D9917F', backgroundColor: color.papel },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titulo: { fontSize: 19, fontFamily: letra.titulo, color: color.tinta },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
});
