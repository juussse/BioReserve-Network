import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonAirbnb } from '../../componentes/BotonAirbnb';
import { CuadroEntrada } from '../../componentes/CuadroEntrada';
import { EstadoBlog } from '../../componentes/EstadoBlog';
import { BotonFlotante } from '../../componentes/Portada';
import { Aparece, Boton, Tarjeta } from '../../componentes/ui';
import Animated, { Easing, ZoomIn } from 'react-native-reanimated';
import { FOTOS } from '../../contenido/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { useBlog } from '../../lib/BlogContexto';
import { color, letra } from '../../lib/tema';
import { useVisita } from '../../visita/VisitaContexto';

export default function Inicio() {
  const margen = useSafeAreaInsets();
  const t = useTextos();
  const { tipo, cabana } = useVisita();
  const { entradas, actualizando, actualizar } = useBlog();

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={color.papel} progressViewOffset={margen.top} />}>
      <View style={[e.portada, { paddingTop: margen.top + 56 }]}>
        <Image source={FOTOS.laguna} accessibilityLabel={t.fotos.laguna} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ left: '38%', top: '50%' }} />
        <View style={[StyleSheet.absoluteFill, e.velo]} />
        <Animated.View entering={ZoomIn.duration(500).easing(Easing.out(Easing.back(1.4)))} style={e.sello}><Image source={require('../../../assets/logo.png')} style={e.logo} contentFit="contain" /></Animated.View>
        <Aparece i={1} style={{ alignItems: 'center' }}>
          <Text style={e.sobre}>{t.inicio.sobre}</Text>
          <Text style={e.nombre} accessibilityRole="header">Cerro Hermoso</Text>
        </Aparece>
        {tipo === 'huesped'
          ? <Boton icono={cabana ? 'bed-outline' : 'qr-code-outline'} texto={cabana ? `${t.cabana.nombre} ${cabana}` : t.visita.leerQr}
              tipo="claro" onPress={() => (cabana ? router.push({ pathname: '/cabana/[numero]', params: { numero: String(cabana) } }) : router.navigate({ pathname: '/camara', params: { modo: 'qr' } }))} />
          : <BotonAirbnb tipo="claro" />}
        <BotonFlotante icono="globe-outline" etiqueta={t.idioma.cambiar} onPress={() => router.push('/idioma')} lado="derecha" />
      </View>

      <Aparece i={2} style={e.seccion}>
        <Text style={e.titulo} accessibilityRole="header">{t.inicio.noticias}</Text>
        <Pressable accessibilityRole="link" hitSlop={12} onPress={() => router.push('/blog')}><Text style={e.enlace}>{t.inicio.todo}</Text></Pressable>
      </Aparece>
      <View style={{ paddingHorizontal: 16 }}><EstadoBlog /></View>
      <View style={e.noticias}>
        {entradas.slice(0, 2).map((x, i) => <CuadroEntrada key={x.id} entrada={x} compacta i={i + 1} />)}
      </View>

      <View style={e.cuerpo}>
        {tipo === 'huesped' ? (
          <Tarjeta i={3}>
            <Text style={e.titulo} accessibilityRole="header">{t.airbnb.titulo}</Text>
            <Text style={e.texto}>{t.airbnb.texto}</Text>
            <BotonAirbnb />
          </Tarjeta>
        ) : null}
        <Tarjeta i={4}>
          <Text style={e.titulo} accessibilityRole="header">{t.donar.titulo}</Text>
          <Text style={e.texto}>{t.donar.corto}</Text>
          <Boton tipo="tonal" icono="heart-outline" texto={t.donar.boton} onPress={() => router.push('/donar')} />
        </Tarjeta>
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  portada: { alignItems: 'center', gap: 14, paddingBottom: 30, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  velo: { backgroundColor: 'rgba(4,38,28,0.44)' },
  sello: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: color.papel },
  logo: { width: 88, height: 88 },
  sobre: { fontSize: 16, lineHeight: 22, letterSpacing: 0.5, color: color.papel },
  noticias: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16 },
  nombre: { fontSize: 42, lineHeight: 48, fontFamily: letra.titulo, textAlign: 'center', color: color.papel },
  seccion: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 22, paddingBottom: 10 },
  titulo: { fontSize: 22, lineHeight: 28, fontFamily: letra.medio, color: color.bosque },
  enlace: { fontSize: 14, fontFamily: letra.medio, color: color.hoja },
  cuerpo: { padding: 16, paddingVertical: 20, gap: 16 },
  texto: { fontSize: 16, lineHeight: 23, color: color.tinta },
});
