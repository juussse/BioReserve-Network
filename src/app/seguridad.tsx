import Ionicons from '@expo/vector-icons/Ionicons';
import { type Href, router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, type Icono, Renglon } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra } from '../lib/tema';

/** Mismo orden que `consejosSeguridad` en los textos. */
const FILAS: { icono: Icono; destino?: Href }[] = [
  { icono: 'paw-outline', destino: '/seccion/fauna-sensible' }, { icono: 'water-outline', destino: '/seccion/fauna-sensible' }, { icono: 'boat-outline', destino: '/seccion/mar' },
  { icono: 'flame-outline', destino: '/seccion/no-fumar' }, { icono: 'flashlight-outline' },
];

export default function Seguridad() {
  const t = useTextos();
  return (
    <ScrollView style={{ backgroundColor: color.papel }} contentContainerStyle={e.pagina}>
      <Text style={e.titulo} accessibilityRole="header">{t.grupos.seguridad}</Text>
      <Pressable accessibilityRole="button" onPress={() => Linking.openURL('tel:911')} style={({ pressed }) => [e.llamar, pressed && { opacity: 0.8 }]}>
        <Ionicons name="call-outline" size={32} color={color.bosque} />
        <Text style={e.llamarTexto}>{t.emergencia.llamar}</Text>
      </Pressable>
      <Text style={e.texto}>{t.emergencia.texto}</Text>
      <View>
        {t.consejosSeguridad.map((c, i) => {
          const { icono, destino } = FILAS[i];
          return <Renglon key={c.titulo} icono={icono} titulo={c.titulo} nota={c.nota} onPress={destino ? () => router.push(destino) : undefined} />;
        })}
      </View>
      <Aviso icono="time-outline" texto={`${t.porConfirmar} ${t.emergencia.pendiente}`} />
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, paddingTop: 4, paddingBottom: 40, gap: 16 },
  titulo: { fontSize: 34, lineHeight: 40, fontFamily: letra.medio, color: color.bosque },
  llamar: { minHeight: 88, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: color.cielo },
  llamarTexto: { flex: 1, fontSize: 27, lineHeight: 33, fontFamily: letra.medio, color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
});
