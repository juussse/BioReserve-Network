import { Image } from 'expo-image';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, Boton } from '../componentes/ui';
import { FOTOS } from '../contenido/fotos';
import { useBlog } from '../lib/BlogContexto';
import { DONAR } from '../lib/config';
import { color } from '../lib/tema';

export default function Donar() {
  const { conectado } = useBlog();
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Image source={FOTOS.coaties.fuente} accessibilityLabel={FOTOS.coaties.alt} style={{ height: 240 }} contentFit="cover" />
      <View style={e.cuerpo}>
        <Text style={e.titulo} accessibilityRole="header">Ayuda a cuidar la reserva</Text>
        <Text style={e.texto}>
          El donativo llega a BioReserves Network, la organización sin fines de lucro de la Reserva Biológica Cerro Hermoso. Apoya la
          restauración de hábitats, la educación, la investigación y las campañas de esterilización.
        </Text>
        {conectado ? null : <Aviso icono="cloud-offline-outline" texto="Necesitas internet para donar. Vuelve aquí cuando tengas señal." />}
        <Boton tipo="donar" icono="heart" texto="Donar con PayPal" onPress={() => Linking.openURL(DONAR)} />
        <Text style={e.nota}>PayPal se abre en tu navegador. La app no ve ni guarda tus datos de pago.</Text>
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 20, gap: 16 },
  titulo: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: color.bosque },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
  nota: { fontSize: 14, lineHeight: 20, color: color.tenue },
});
