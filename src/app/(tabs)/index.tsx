import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EstadoBlog } from '../../componentes/EstadoBlog';
import { TarjetaEntrada } from '../../componentes/TarjetaEntrada';
import { Boton } from '../../componentes/ui';
import { FOTOS } from '../../contenido/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { useBlog } from '../../lib/BlogContexto';
import { color, radio } from '../../lib/tema';
import { TarjetasInicio } from '../../visita/TarjetasInicio';

export default function Inicio() {
  const { entradas, cargando, actualizando, actualizar } = useBlog();
  const margen = useSafeAreaInsets();
  const t = useTextos();

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.hoja} />}>
      <View>
        <Image source={FOTOS.laguna} accessibilityLabel={t.fotos.laguna} style={{ height: 250 + margen.top }} contentFit="cover" />
        <Pressable accessibilityRole="button" onPress={() => router.push('/idioma')} style={[e.idioma, { top: margen.top + 12 }]}>
          <Ionicons name="globe-outline" size={20} color={color.bosque} />
          <Text style={e.idiomaTexto}>{t.idioma.cambiar}</Text>
        </Pressable>
        <View style={e.placa}>
          <Image source={require('../../../assets/logo.png')} style={e.logo} contentFit="contain" />
          <View style={{ flex: 1 }}>
            <Text style={e.sobre}>{t.inicio.sobre}</Text>
            <Text style={e.nombre} accessibilityRole="header">Cerro Hermoso</Text>
            <Text style={e.lugar}>{t.inicio.lugar}</Text>
          </View>
        </View>
      </View>

      <View style={e.cuerpo}>
        <TarjetasInicio />
        <View style={e.fila}>
          <Text style={e.encabezado} accessibilityRole="header">{t.inicio.reciente}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/blog')} hitSlop={12}>
            <Text style={e.enlace}>{t.inicio.todo}</Text>
          </Pressable>
        </View>
        <EstadoBlog />
        {entradas.slice(0, 3).map((x) => <TarjetaEntrada key={x.id} entrada={x} />)}
        {entradas.length === 0 && (cargando || actualizando) ? <ActivityIndicator color={color.hoja} style={{ padding: 32 }} /> : null}

        <View style={e.donar}>
          <Text style={e.donarTitulo} accessibilityRole="header">{t.donar.titulo}</Text>
          <Text style={e.donarTexto}>{t.donar.corto}</Text>
          <Boton tipo="donar" icono="heart" texto={t.donar.boton} onPress={() => router.push('/donar')} />
        </View>
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  idioma: { position: 'absolute', right: 14, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 22, backgroundColor: color.papel },
  idiomaTexto: { fontSize: 15, fontWeight: '700', color: color.bosque },
  placa: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 16, marginTop: -44, padding: 14, backgroundColor: color.papel, borderRadius: radio, borderWidth: 1, borderColor: color.linea },
  logo: { width: 72, height: 72 },
  sobre: { fontSize: 15, color: color.tenue },
  nombre: { fontSize: 27, lineHeight: 32, fontWeight: '800', color: color.bosque, letterSpacing: -0.4 },
  lugar: { fontSize: 14, color: color.tenue, marginTop: 2 },
  cuerpo: { padding: 16, paddingTop: 28, gap: 12 },
  fila: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  encabezado: { fontSize: 21, fontWeight: '800', color: color.tinta },
  enlace: { fontSize: 15, fontWeight: '700', color: color.hoja },
  donar: { marginTop: 16, padding: 20, gap: 12, borderRadius: radio, backgroundColor: color.bosque },
  donarTitulo: { fontSize: 21, fontWeight: '800', color: color.papel },
  donarTexto: { fontSize: 16, lineHeight: 23, color: color.salvia },
});
