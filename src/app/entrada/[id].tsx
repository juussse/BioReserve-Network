import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import Animated, { FadeIn } from 'react-native-reanimated';
import { openBrowserAsync } from 'expo-web-browser';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FotoBlog } from '../../componentes/FotoBlog';
import { Boton } from '../../componentes/ui';
import { useIdioma } from '../../idioma/IdiomaContexto';
import { useEntradaTraducida } from '../../lib/traduccion';
import { useBlog } from '../../lib/BlogContexto';
import { color, letra } from '../../lib/tema';
import { fechaLarga } from '../../lib/texto';

export default function PantallaEntrada() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entradas, cargando, conectado } = useBlog();
  const { t, idioma } = useIdioma();
  const [original, setOriginal] = useState(false);
  const base = entradas.find((x) => x.id === id);
  const { entrada, estado, traducible } = useEntradaTraducida(base, idioma, true, original);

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
        {traducible ? (
          <Animated.View key={estado} entering={FadeIn.duration(220)} style={e.aviso}>
            {estado === 'traduciendo' ? <ActivityIndicator size="small" color={color.hoja} /> : null}
            <Text style={e.avisoTexto}>{estado === 'traduciendo' ? t.blog.traduciendo : estado === 'falla' ? t.blog.fallaTraduccion : estado === 'traducida' ? t.blog.traducido : ''}</Text>
            {estado === 'traducida' || estado === 'original' ? (
              <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setOriginal((o) => !o)}>
                <Text style={e.avisoAccion}>{original ? t.blog.verTraduccion : t.blog.verOriginal}</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
        <Animated.View key={`${estado}-${original}`} entering={FadeIn.duration(260)} style={{ gap: 14 }}>
        <Text style={e.titulo} accessibilityRole="header" selectable>{entrada.titulo}</Text>
        {entrada.cuerpo
          ? entrada.cuerpo.map((b, i) => (
              <Text key={i} style={b.tipo === 'titulo' ? e.subtitulo : e.texto} selectable>
                {b.tipo === 'lista' ? `•  ${b.texto}` : b.texto}
              </Text>
            ))
          : <Text style={e.texto} selectable>{entrada.resumen}</Text>}
        </Animated.View>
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
  titulo: { fontSize: 27, lineHeight: 33, fontFamily: letra.titulo, color: color.bosque },
  subtitulo: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: color.tinta, marginTop: 6 },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  avisoTexto: { fontSize: 13, color: color.tenue },
  avisoAccion: { fontSize: 13, fontFamily: letra.medio, color: color.hoja },
});
