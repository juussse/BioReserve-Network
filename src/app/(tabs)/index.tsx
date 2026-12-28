import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageContentPosition, type ImageSource } from 'expo-image';
import { type Href, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonAirbnb } from '../../componentes/BotonAirbnb';
import { Degradado } from '../../componentes/Portada';
import { Boton, Tarjeta } from '../../componentes/ui';
import { FOTO_MAPA, FOTOS } from '../../contenido/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra } from '../../lib/tema';
import { useVisita } from '../../visita/VisitaContexto';

export default function Inicio() {
  const margen = useSafeAreaInsets();
  const t = useTextos();
  const { tipo, cabana } = useVisita();
  const cuadros: { texto: string; foto: ImageSource | number; destino: Href; encuadre?: ImageContentPosition }[] = [
    { texto: t.fauna.corto, foto: FOTOS.jacana, destino: { pathname: '/fauna', params: { vista: 'especies' } }, encuadre: { left: '31%', top: '30%' } },
    { texto: t.pestanas.blog, foto: FOTOS.flor, destino: '/blog', encuadre: { left: '45%', top: '50%' } },
    { texto: t.pestanas.mapa, foto: FOTO_MAPA, destino: '/mapa' },
    { texto: t.grupos.seguridad, foto: FOTOS.aguila, destino: '/seguridad', encuadre: { left: '75%', top: '30%' } },
  ];

  return (
    <ScrollView>
      <View style={[e.portada, { paddingTop: margen.top + 68 }]}>
        <Image source={FOTOS.laguna} accessibilityLabel={t.fotos.laguna} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ left: '38%', top: '50%' }} />
        <View style={[StyleSheet.absoluteFill, e.velo]} />
        <Pressable accessibilityRole="button" accessibilityLabel={t.idioma.cambiar} onPress={() => router.push('/idioma')} style={[e.idioma, { top: margen.top + 10 }]}>
          <Ionicons name="globe-outline" size={22} color={color.bosque} />
        </Pressable>
        <View style={e.sello}><Image source={require('../../../assets/logo.png')} style={e.logo} contentFit="contain" /></View>
        <View style={{ alignItems: 'center' }}>
          <Text style={e.sobre}>{t.inicio.sobre}</Text>
          <Text style={e.nombre} accessibilityRole="header">Cerro Hermoso</Text>
        </View>
        {tipo === 'huesped'
          ? <Boton icono={cabana ? 'bed-outline' : 'qr-code-outline'} texto={cabana ? `${t.cabana.nombre} ${cabana}` : t.visita.leerQr}
              onPress={() => (cabana ? router.push({ pathname: '/cabana/[numero]', params: { numero: String(cabana) } }) : router.navigate({ pathname: '/camara', params: { modo: 'qr' } }))} />
          : <BotonAirbnb />}
      </View>

      <View style={e.cuadros}>
        {cuadros.map((c) => (
          <Pressable key={c.texto} accessibilityRole="button" onPress={() => router.navigate(c.destino)} style={({ pressed }) => [e.cuadro, pressed && { opacity: 0.85 }]}>
            <Image source={c.foto} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={c.encuadre} />
            <Degradado tono="#04261C" fuerza={0.86} desde={0.35} />
            <Text style={e.cuadroTexto}>{c.texto}</Text>
          </Pressable>
        ))}
      </View>

      <View style={e.cuerpo}>
        {tipo === 'huesped' ? (
          <Tarjeta>
            <Text style={e.titulo} accessibilityRole="header">{t.airbnb.titulo}</Text>
            <Text style={e.texto}>{t.airbnb.texto}</Text>
            <BotonAirbnb />
          </Tarjeta>
        ) : null}
        <Tarjeta>
          <Text style={e.titulo} accessibilityRole="header">{t.donar.titulo}</Text>
          <Text style={e.texto}>{t.donar.corto}</Text>
          <Boton tipo="contorno" texto={t.donar.boton} onPress={() => router.push('/donar')} />
        </Tarjeta>
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  idioma: { position: 'absolute', right: 16, width: 48, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.94)' },
  portada: { alignItems: 'center', gap: 14, paddingBottom: 34, paddingHorizontal: 20 },
  velo: { backgroundColor: 'rgba(4,38,28,0.44)' },
  sello: { width: 108, height: 108, borderRadius: 54, alignItems: 'center', justifyContent: 'center', backgroundColor: color.papel },
  logo: { width: 98, height: 98 },
  sobre: { fontSize: 17, lineHeight: 24, color: color.papel },
  nombre: { fontSize: 44, lineHeight: 51, fontFamily: letra.medio, textAlign: 'center', color: color.papel },
  cuadros: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingTop: 4, backgroundColor: color.papel },
  cuadro: { flexBasis: '49%', flexGrow: 1, height: 158, justifyContent: 'flex-end', overflow: 'hidden' },
  cuadroTexto: { padding: 14, fontSize: 21, lineHeight: 26, fontFamily: letra.medio, color: color.papel },
  cuerpo: { padding: 16, paddingVertical: 20, gap: 16 },
  titulo: { fontSize: 23, lineHeight: 28, fontFamily: letra.medio, color: color.bosque },
  texto: { fontSize: 16, lineHeight: 23, color: color.tinta },
});
