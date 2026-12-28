import { Image } from 'expo-image';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, Boton } from '../componentes/ui';
import { FOTOS } from '../contenido/fotos';
import { useTextos } from '../idioma/IdiomaContexto';
import { useBlog } from '../lib/BlogContexto';
import { DONAR } from '../lib/config';
import { color, letra } from '../lib/tema';

export default function Donar() {
  const { conectado } = useBlog();
  const t = useTextos();
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Image source={FOTOS.coaties} accessibilityLabel={t.fotos.coaties} style={{ height: 240 }} contentFit="cover" />
      <View style={e.cuerpo}>
        <Text style={e.titulo} accessibilityRole="header">{t.donar.titulo}</Text>
        <Text style={e.texto}>{t.donar.texto}</Text>
        {conectado ? null : <Aviso icono="cloud-offline-outline" texto={t.donar.sinRed} />}
        <Boton tipo="contorno" texto={t.donar.paypal} onPress={() => Linking.openURL(DONAR)} />
        <Text style={e.nota}>{t.donar.nota}</Text>
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 20, gap: 16 },
  titulo: { fontSize: 26, lineHeight: 32, fontFamily: letra.titulo, color: color.bosque },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
  nota: { fontSize: 14, lineHeight: 20, color: color.tenue },
});
