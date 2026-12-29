import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EstadoBlog, hayAviso } from '../componentes/EstadoBlog';
import { CuadroEntrada } from '../componentes/CuadroEntrada';
import { BotonVolver } from '../componentes/Portada';
import { useTextos } from '../idioma/IdiomaContexto';
import { useBlog } from '../lib/BlogContexto';
import { color, letra } from '../lib/tema';
import { haceCuanto } from '../lib/texto';

export default function Blog() {
  const blog = useBlog();
  const { entradas, actualizado, cargando, actualizando, actualizar } = blog;
  const t = useTextos();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
    <FlatList
      data={entradas}
      keyExtractor={(x) => x.id}
      renderItem={({ item, index }) => <CuadroEntrada entrada={item} grande={index === 0} i={index} />}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingTop: top + 56, paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.hoja} progressViewOffset={top} />}
      ListHeaderComponent={<View style={{ gap: 12, paddingBottom: 4 }}><Text style={e.titulo} accessibilityRole="header">{t.inicio.noticias}</Text>{hayAviso(blog) ? <EstadoBlog /> : null}</View>}
      ListEmptyComponent={cargando || actualizando ? <ActivityIndicator color={color.hoja} style={{ padding: 40, marginTop: top }} /> : undefined}
      ListFooterComponent={actualizado ? <Text style={e.pie}>{t.blog.actualizado(haceCuanto(actualizado, t))}</Text> : undefined}
    />
    <BotonVolver oscuro />
    </View>
  );
}

const e = StyleSheet.create({
  titulo: { fontSize: 32, lineHeight: 40, fontFamily: letra.titulo, color: color.tinta, paddingLeft: 4 },
  pie: { textAlign: 'center', fontSize: 13, color: color.tenue, padding: 16 },
});
