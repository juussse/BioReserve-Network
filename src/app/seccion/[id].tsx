import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, Boton } from '../../componentes/ui';
import { FOTOS } from '../../contenido/fotos';
import { buscarSeccion } from '../../contenido/secciones';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color } from '../../lib/tema';

export default function PantallaSeccion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTextos();
  const base = buscarSeccion(id);
  if (!base) return <Text style={[e.texto, { padding: 24 }]}>{t.seccionNoExiste}</Text>;
  const s = t.secciones[base.id];
  const { foto, url } = base;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Stack.Screen options={{ title: s.titulo }} />
      {foto ? <Image source={FOTOS[foto]} accessibilityLabel={t.fotos[foto]} style={e.foto} contentFit="cover" /> : null}
      <View style={e.cuerpo}>
        {s.parrafos?.map((p) => <Text key={p} style={e.texto}>{p}</Text>)}
        {s.puntos?.map((p) => (
          <View key={p} style={e.punto}>
            <View style={e.marca} />
            <Text style={[e.texto, { flex: 1 }]}>{p}</Text>
          </View>
        ))}
        {s.accion && url ? <Boton texto={s.accion} icono="call" onPress={() => Linking.openURL(url)} /> : null}
        {s.pendiente ? <Aviso icono="time-outline" texto={`${t.porConfirmar} ${s.pendiente}`} /> : null}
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
