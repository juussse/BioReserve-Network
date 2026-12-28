import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EstadoBlog, hayAviso } from '../componentes/EstadoBlog';
import { CuadroEntrada } from '../componentes/CuadroEntrada';
import { BotonVolver } from '../componentes/Portada';
import { useTextos } from '../idioma/IdiomaContexto';
import { useBlog } from '../lib/BlogContexto';
import { color } from '../lib/tema';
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
      renderItem={({ item, index }) => <CuadroEntrada entrada={item} grande={index === 0} />}
      contentContainerStyle={{ gap: 4 }}
      refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.hoja} progressViewOffset={top} />}
      ListHeaderComponent={hayAviso(blog) ? <View style={{ paddingTop: top + 56, paddingHorizontal: 16, paddingBottom: 12 }}><EstadoBlog /></View> : undefined}
      ListEmptyComponent={cargando || actualizando ? <ActivityIndicator color={color.hoja} style={{ padding: 40, marginTop: top }} /> : undefined}
      ListFooterComponent={actualizado ? <Text style={e.pie}>{t.blog.actualizado(haceCuanto(actualizado, t))}</Text> : undefined}
    />
    <BotonVolver />
    </View>
  );
}

const e = StyleSheet.create({
  pie: { textAlign: 'center', fontSize: 13, color: color.tenue, padding: 16 },
});
