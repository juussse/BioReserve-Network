import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, type Icono, Renglon, Tocable } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra, radio } from '../lib/tema';

/** Mismo orden que `consejosSeguridad` en los textos. */
const ICONOS: Icono[] = ['paw-outline', 'water-outline', 'boat-outline', 'flame-outline', 'flashlight-outline'];

export default function Seguridad() {
  const t = useTextos();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={e.pagina}>
      <Tocable accessibilityRole="button" onPress={() => Linking.openURL('tel:911')} style={e.llamar}>
        <Ionicons name="call" size={26} color={color.bosque} />
        <Text style={e.llamarTexto}>{t.emergencia.llamar}</Text>
      </Tocable>
      <Text style={e.texto}>{t.emergencia.texto}</Text>
      <View>
        {t.consejosSeguridad.map((c, i) => <Renglon key={c.titulo} icono={ICONOS[i]} titulo={c.titulo} nota={c.nota} />)}
      </View>
      <Aviso icono="time-outline" texto={`${t.porConfirmar} ${t.emergencia.pendiente}`} />
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, paddingTop: 8, paddingBottom: 40, gap: 16 },
  llamar: { minHeight: 64, borderRadius: radio, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: color.cielo },
  llamarTexto: { flex: 1, fontSize: 22, lineHeight: 28, fontFamily: letra.medio, color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
});
