import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text } from 'react-native';

import { EstadoBlog } from '../../componentes/EstadoBlog';
import { TarjetaEntrada } from '../../componentes/TarjetaEntrada';
import { useBlog } from '../../lib/BlogContexto';
import { color } from '../../lib/tema';
import { haceCuanto } from '../../lib/texto';

export default function Blog() {
  const { entradas, actualizado, cargando, actualizando, actualizar } = useBlog();
  return (
    <FlatList
      data={entradas}
      keyExtractor={(x) => x.id}
      renderItem={({ item }) => <TarjetaEntrada entrada={item} />}
      contentContainerStyle={e.lista}
      refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.hoja} />}
      ListHeaderComponent={<EstadoBlog />}
      ListEmptyComponent={cargando || actualizando ? <ActivityIndicator color={color.hoja} style={{ padding: 40 }} /> : undefined}
      ListFooterComponent={actualizado ? <Text style={e.pie}>Actualizado {haceCuanto(actualizado)}</Text> : undefined}
    />
  );
}

const e = StyleSheet.create({
  lista: { padding: 16, gap: 12 },
  pie: { textAlign: 'center', fontSize: 13, color: color.tenue, padding: 12 },
});
