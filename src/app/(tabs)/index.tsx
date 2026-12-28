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
import { color, letra } from '../../lib/tema';
import { TarjetasInicio } from '../../visita/TarjetasInicio';

export default function Inicio() {
  const { entradas, cargando, actualizando, actualizar } = useBlog();
  const margen = useSafeAreaInsets();
  const t = useTextos();

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.hoja} />}>
      <View style={[e.portada, { paddingTop: margen.top + 64 }]}>
        <Image source={FOTOS.laguna} accessibilityLabel={t.fotos.laguna} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={[StyleSheet.absoluteFill, e.velo]} />
        <Pressable accessibilityRole="button" onPress={() => router.push('/idioma')} style={[e.idioma, { top: margen.top + 12 }]}>
          <Ionicons name="globe-outline" size={20} color={color.bosque} />
          <Text style={e.idiomaTexto}>{t.idioma.cambiar}</Text>
        </Pressable>
        <View style={e.sello}><Image source={require('../../../assets/logo.png')} style={e.logo} contentFit="contain" /></View>
        <Text style={e.sobre}>{t.inicio.sobre}</Text>
        <Text style={e.nombre} accessibilityRole="header">Cerro Hermoso</Text>
        <Text style={e.lugar}>{t.inicio.lugar}</Text>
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
          <Boton tipo="contorno" texto={t.donar.boton} onPress={() => router.push('/donar')} />
        </View>
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  idioma: { position: 'absolute', right: 14, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, backgroundColor: color.cielo },
  idiomaTexto: { fontSize: 15, fontWeight: '700', color: color.bosque },
  portada: { alignItems: 'center', paddingBottom: 28, paddingHorizontal: 20 },
  velo: { backgroundColor: 'rgba(4,38,28,0.5)' },
  sello: { width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)', marginBottom: 14 },
  logo: { width: 88, height: 88 },
  sobre: { fontSize: 17, color: color.papel },
  nombre: { fontSize: 40, lineHeight: 48, fontFamily: letra.titulo, textAlign: 'center', color: color.papel },
  lugar: { fontSize: 15, color: color.papel },
  cuerpo: { padding: 16, paddingTop: 20, gap: 12 },
  fila: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  encabezado: { fontSize: 21, fontFamily: letra.titulo, color: color.tinta },
  enlace: { fontSize: 15, fontWeight: '700', color: color.hoja },
  donar: { marginTop: 16, padding: 20, gap: 12, borderWidth: 1, borderColor: color.linea, backgroundColor: color.papel },
  donarTitulo: { fontSize: 23, fontFamily: letra.titulo, textAlign: 'center', color: color.bosque },
  donarTexto: { fontSize: 16, lineHeight: 23, textAlign: 'center', color: color.tinta },
});
