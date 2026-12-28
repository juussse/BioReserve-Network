import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra, radio } from '../lib/tema';

export type Tipo = 'huesped' | 'visita';

export function OpcionesVisita({ actual, onElegir }: { actual: Tipo | null; onElegir: (t: Tipo) => void }) {
  const { visita: t } = useTextos();
  const opciones: { tipo: Tipo; icono: Icono; titulo: string; nota: string }[] = [
    { tipo: 'huesped', icono: 'bed-outline', titulo: t.hospedo, nota: t.hospedoNota },
    { tipo: 'visita', icono: 'walk-outline', titulo: t.visito, nota: t.visitoNota },
  ];
  return (
    <View style={{ gap: 14 }}>
      {opciones.map((o) => (
        <Pressable key={o.tipo} accessibilityRole="button" accessibilityState={{ selected: o.tipo === actual }} onPress={() => onElegir(o.tipo)}
          style={({ pressed }) => [e.opcion, (pressed || o.tipo === actual) && { backgroundColor: color.salvia, borderColor: color.hoja }]}>
          <Ionicons name={o.icono} size={30} color={color.hoja} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={e.opcionTitulo}>{o.titulo}</Text>
            <Text style={e.nota}>{o.nota}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

/** Segunda pantalla la primera vez que se abre la app. */
export function PreguntaVisita({ onElegir }: { onElegir: (t: Tipo) => void }) {
  const { visita: t } = useTextos();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: color.fondo }} contentContainerStyle={[e.pagina, { paddingTop: top + 32, paddingBottom: bottom + 24 }]}>
      <Text style={e.titulo} accessibilityRole="header">{t.pregunta}</Text>
      <OpcionesVisita actual={null} onElegir={onElegir} />
      <Text style={[e.nota, { textAlign: 'center' }]}>{t.cambiarNota}</Text>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 24 },
  titulo: { fontSize: 27, lineHeight: 34, fontFamily: letra.titulo, textAlign: 'center', color: color.bosque },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: radio, borderWidth: 1, borderColor: color.linea, backgroundColor: color.papel },
  opcionTitulo: { fontSize: 19, fontWeight: '700', color: color.tinta },
  nota: { fontSize: 15, lineHeight: 21, color: color.tenue },
});
