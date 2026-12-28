import { useLocalSearchParams } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FotoBlog } from '../../componentes/FotoBlog';
import { Boton } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { useBlog } from '../../lib/BlogContexto';
import { color } from '../../lib/tema';
import { fechaLarga } from '../../lib/texto';

export default function PantallaEntrada() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entradas, cargando, conectado } = useBlog();
  const t = useTextos();
  const entrada = entradas.find((x) => x.id === id);

  if (!entrada) {
    return cargando
      ? <ActivityIndicator color={color.hoja} style={{ flex: 1 }} />
      : <Text style={[e.texto, { padding: 24 }]}>{t.blog.noExiste}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <FotoBlog url={entrada.imagen} style={e.foto} ajuste="contain" />
      <View style={e.cuerpo}>
        <Text style={e.fecha}>{fechaLarga(entrada.fecha, t)}</Text>
        <Text style={e.titulo} accessibilityRole="header" selectable>{entrada.titulo}</Text>
        {entrada.cuerpo
          ? entrada.cuerpo.map((b, i) => (
              <Text key={i} style={b.tipo === 'titulo' ? e.subtitulo : e.texto} selectable>
                {b.tipo === 'lista' ? `•  ${b.texto}` : b.texto}
              </Text>
            ))
          : <Text style={e.texto} selectable>{entrada.resumen}</Text>}
        {conectado
          ? <Boton texto={t.blog.pagina} icono="open-outline" onPress={() => openBrowserAsync(entrada.enlace)} />
          : <Text style={e.fecha}>{t.blog.enlaces}</Text>}
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  foto: { width: '100%', aspectRatio: 1.15, backgroundColor: color.salvia },
  cuerpo: { padding: 20, gap: 14 },
  fecha: { fontSize: 14, color: color.tenue },
  titulo: { fontSize: 27, lineHeight: 33, fontWeight: '800', color: color.bosque, letterSpacing: -0.3 },
  subtitulo: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: color.tinta, marginTop: 6 },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
});
