import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FOTOS } from '../contenido/fotos';
import { RESERVAS } from '../contenido/reservas';
import { useTextos } from '../idioma/IdiomaContexto';
import { entrada, Tocable } from '../componentes/ui';
import { color, letra, radio } from '../lib/tema';

export function ElegirReserva({ onElegir }: { onElegir: (id: string) => void }) {
  const t = useTextos();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: color.fondo }} contentContainerStyle={[e.pagina, { paddingTop: top + 40, paddingBottom: bottom + 24 }]}>
      <Text style={e.titulo} accessibilityRole="header">{t.reservas.titulo}</Text>
      {RESERVAS.map((r, i) => (
        <Tocable key={r.id} entering={entrada(i + 1)} accessibilityRole="button" accessibilityLabel={`${t.inicio.sobre} ${r.nombre}, ${r.lugar}`} onPress={() => onElegir(r.id)} style={e.tarjeta}>
          <Image source={FOTOS[r.foto]} style={{ height: 210 }} contentFit="cover" contentPosition={{ left: '38%', top: '50%' }} />
          <View style={e.fila}>
            <View style={{ flex: 1 }}>
              <Text style={e.nota}>{t.inicio.sobre}</Text>
              <Text style={e.nombre}>{r.nombre}</Text>
              <Text style={e.nota}>{r.lugar}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={color.hoja} />
          </View>
        </Tocable>
      ))}
      {RESERVAS.length === 1 ? <Text style={[e.nota, { textAlign: 'center' }]}>{t.reservas.nota}</Text> : null}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 24 },
  titulo: { fontSize: 31, lineHeight: 37, fontFamily: letra.titulo, textAlign: 'center', color: color.bosque },
  tarjeta: { backgroundColor: color.hielo, borderRadius: radio },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18 },
  nombre: { fontSize: 27, lineHeight: 33, fontFamily: letra.titulo, color: color.bosque },
  nota: { fontSize: 16, lineHeight: 22, color: color.tenue },
});
