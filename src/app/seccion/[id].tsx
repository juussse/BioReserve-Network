import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, Boton } from '../../componentes/ui';
import { FOTOS } from '../../contenido/fotos';
import { buscarSeccion } from '../../contenido/secciones';
import { color } from '../../lib/tema';

export default function PantallaSeccion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = buscarSeccion(id);
  if (!s) return <Text style={[e.texto, { padding: 24 }]}>No encontramos esta sección.</Text>;
  const foto = s.foto ? FOTOS[s.foto] : null;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Stack.Screen options={{ title: s.titulo }} />
      {foto ? <Image source={foto.fuente} accessibilityLabel={foto.alt} style={e.foto} contentFit="cover" /> : null}
      <View style={e.cuerpo}>
        {s.parrafos?.map((p) => <Text key={p} style={e.texto}>{p}</Text>)}
        {s.puntos?.map((p) => (
          <View key={p} style={e.punto}>
            <View style={e.marca} />
            <Text style={[e.texto, { flex: 1 }]}>{p}</Text>
          </View>
        ))}
        {s.accion ? <Boton texto={s.accion.texto} icono="call" onPress={() => Linking.openURL(s.accion!.url)} /> : null}
        {s.pendiente ? <Aviso icono="time-outline" texto={`Por confirmar con la reserva: ${s.pendiente}`} /> : null}
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  foto: { width: '100%', height: 230 },
  cuerpo: { padding: 20, gap: 14 },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
  punto: { flexDirection: 'row', gap: 12 },
  marca: { width: 8, height: 8, borderRadius: 4, marginTop: 9, backgroundColor: color.hoja },
});
