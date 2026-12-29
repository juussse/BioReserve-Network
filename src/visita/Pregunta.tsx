import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { entrada, Tocable } from '../componentes/ui';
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
      {opciones.map((o, i) => (
        <Tocable key={o.tipo} entering={entrada(i + 1)} accessibilityRole="button" accessibilityState={{ selected: o.tipo === actual }} onPress={() => onElegir(o.tipo)}
          style={[e.opcion, o.tipo === actual && { backgroundColor: color.cielo }]}>
          <Ionicons name={o.icono} size={30} color={color.hoja} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={e.opcionTitulo}>{o.titulo}</Text>
            <Text style={e.nota}>{o.nota}</Text>
          </View>
        </Tocable>
      ))}
    </View>
  );
}

/** Se muestra después de elegir la reserva, la primera vez que se abre la app. */
export function PreguntaVisita({ onElegir }: { onElegir: (t: Tipo) => void }) {
  const { visita: t } = useTextos();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: color.fondo }} contentContainerStyle={[e.pagina, { paddingTop: top + 64, paddingBottom: bottom + 24 }]}>
      <Text style={e.titulo} accessibilityRole="header">{t.pregunta}</Text>
      <OpcionesVisita actual={null} onElegir={onElegir} />
      <Text style={[e.nota, { textAlign: 'center' }]}>{t.cambiarNota}</Text>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 24 },
  titulo: { fontSize: 31, lineHeight: 37, fontFamily: letra.titulo, textAlign: 'center', color: color.bosque },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, backgroundColor: color.hielo, borderRadius: radio },
  opcionTitulo: { fontSize: 20, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 15, lineHeight: 21, color: color.tenue },
});
