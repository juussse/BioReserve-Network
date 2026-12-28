import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EstadoBlog, hayAviso } from '../../componentes/EstadoBlog';
import { FotoBlog } from '../../componentes/FotoBlog';
import { Degradado } from '../../componentes/Portada';
import { useTextos } from '../../idioma/IdiomaContexto';
import { useBlog } from '../../lib/BlogContexto';
import { color, letra } from '../../lib/tema';
import { fechaLarga, haceCuanto } from '../../lib/texto';
import type { Entrada } from '../../lib/tipos';

export default function Blog() {
  const blog = useBlog();
  const { entradas, actualizado, cargando, actualizando, actualizar } = blog;
  const t = useTextos();
  const { top } = useSafeAreaInsets();
  return (
    <FlatList
      data={entradas}
      keyExtractor={(x) => x.id}
      renderItem={({ item, index }) => <Cuadro entrada={item} grande={index === 0} />}
      contentContainerStyle={{ gap: 4 }}
      refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.hoja} progressViewOffset={top} />}
      ListHeaderComponent={hayAviso(blog) ? <View style={{ paddingTop: top + 12, paddingHorizontal: 16, paddingBottom: 12 }}><EstadoBlog /></View> : undefined}
      ListEmptyComponent={cargando || actualizando ? <ActivityIndicator color={color.hoja} style={{ padding: 40, marginTop: top }} /> : undefined}
      ListFooterComponent={actualizado ? <Text style={e.pie}>{t.blog.actualizado(haceCuanto(actualizado, t))}</Text> : undefined}
    />
  );
}

function Cuadro({ entrada, grande }: { entrada: Entrada; grande: boolean }) {
  const t = useTextos();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/entrada/[id]', params: { id: entrada.id } })} style={({ pressed }) => [e.cuadro, { height: grande ? 400 : 210 }, pressed && { opacity: 0.88 }]}>
      <FotoBlog url={entrada.imagen} style={StyleSheet.absoluteFill} ajuste="cover" respaldo />
      <Degradado tono="#04261C" fuerza={0.9} desde={0.2} />
      <View style={e.texto}>
        <Text style={e.fecha}>{fechaLarga(entrada.fecha, t)}</Text>
        <Text style={[e.titulo, grande && { fontSize: 32, lineHeight: 38 }]} numberOfLines={3}>{entrada.titulo}</Text>
      </View>
    </Pressable>
  );
}

const e = StyleSheet.create({
  cuadro: { justifyContent: 'flex-end', overflow: 'hidden', backgroundColor: color.salvia },
  texto: { padding: 20, paddingBottom: 16, gap: 2 },
  fecha: { fontSize: 14, lineHeight: 20, color: color.papel },
  titulo: { fontSize: 24, lineHeight: 29, fontFamily: letra.medio, color: color.papel },
  pie: { textAlign: 'center', fontSize: 13, color: color.tenue, padding: 16 },
});
