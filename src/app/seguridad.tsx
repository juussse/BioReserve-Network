import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '../componentes/ui';
import { FOTOS } from '../contenido/fotos';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra, radio } from '../lib/tema';
import { Emergencia } from '../visita/Emergencia';

/** Consejos breves que ve el visitante antes de llegar a Inicio. */
export default function Seguridad() {
  const t = useTextos();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        <Image source={FOTOS.laguna} accessibilityLabel={t.fotos.laguna} style={{ height: 180 }} contentFit="cover" />
        <View style={e.cuerpo}>
          <Text style={e.titulo} accessibilityRole="header">{t.cabana.bienvenido}</Text>
          <Text style={e.texto}>{t.visita.antes}</Text>
          <View style={e.caja}>
            {t.visita.consejos.map((c) => (
              <View key={c} style={e.punto}>
                <View style={e.marca} />
                <Text style={[e.texto, { flex: 1 }]}>{c}</Text>
              </View>
            ))}
          </View>
          <Emergencia />
        </View>
      </ScrollView>
      <View style={[e.pie, { paddingBottom: 12 + bottom }]}>
        <Boton texto={t.cabana.entendido} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 20, gap: 16 },
  titulo: { fontSize: 26, lineHeight: 32, fontFamily: letra.titulo, color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  caja: { gap: 12, padding: 16, borderRadius: radio, borderWidth: 1, borderColor: color.linea, backgroundColor: color.papel },
  punto: { flexDirection: 'row', gap: 12 },
  marca: { width: 8, height: 8, borderRadius: 4, marginTop: 8, backgroundColor: color.hoja },
  pie: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: color.papel, borderTopWidth: 1, borderTopColor: color.linea },
});
