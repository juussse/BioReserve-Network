import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FotoSuave } from '../componentes/Portada';
import { Boton, type Icono, Punto, Tarjeta } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra } from '../lib/tema';

const ICONOS: Icono[] = ['water-outline', 'bug-outline', 'footsteps-outline', 'sunny-outline', 'telescope-outline', 'flashlight-outline'];

/** Consejos para la visita. Sola la primera vez; después se abre desde La reserva. */
export function Recomendaciones({ boton, onListo }: { boton: string; onListo: () => void }) {
  const t = useTextos();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: color.fondo }}>
      <ScrollView>
        <FotoSuave foto="aguila" alto={270} encuadre={{ left: '75%', top: '30%' }} />
        <View style={e.cuerpo}>
          <Text style={e.titulo} accessibilityRole="header">{t.consejos.titulo}</Text>
          <Text style={e.subtitulo} accessibilityRole="header">{t.consejos.llevar}</Text>
          <View style={e.cuadricula}>
            {t.consejos.cosas.map((c, i) => (
              <Tarjeta key={c} style={e.cosa}>
                <Ionicons name={ICONOS[i]} size={28} color={color.hoja} />
                <Text style={e.cosaTexto}>{c}</Text>
              </Tarjeta>
            ))}
          </View>
          <Text style={e.subtitulo} accessibilityRole="header">{t.consejos.aqui}</Text>
          <Tarjeta>
            {[...t.visita.consejos, ...(t.secciones['fauna-sensible'].puntos ?? []).slice(0, 2)].map((c) => <Punto key={c} texto={c} />)}
          </Tarjeta>
        </View>
      </ScrollView>
      <View style={[e.pie, { paddingBottom: 12 + bottom }]}><Boton texto={boton} onPress={onListo} /></View>
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 20, paddingTop: 0, paddingBottom: 32, gap: 14 },
  titulo: { fontSize: 33, lineHeight: 39, fontFamily: letra.medio, color: color.bosque },
  subtitulo: { fontSize: 21, lineHeight: 26, marginTop: 6, fontFamily: letra.medio, color: color.bosque },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cosa: { flexBasis: '30%', flexGrow: 1, minHeight: 104, padding: 10, gap: 8, alignItems: 'center', justifyContent: 'center' },
  cosaTexto: { fontSize: 14, lineHeight: 18, fontWeight: '600', textAlign: 'center', color: color.bosque },
  pie: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: color.papel },
});
