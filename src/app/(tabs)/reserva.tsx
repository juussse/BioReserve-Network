import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { type Href, router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMensajes } from '../../componentes/Mensajes';
import { Aparece, type Icono } from '../../componentes/ui';
import { RESERVAS } from '../../contenido/reservas';
import { IDIOMAS, useIdioma } from '../../idioma/IdiomaContexto';
import { AIRBNB, REGISTRO_ACTIVO } from '../../lib/config';
import { color, letra, radio } from '../../lib/tema';
import { useVisita } from '../../visita/VisitaContexto';

type Fila = { icono: Icono; titulo: string; valor?: string; ir: () => void };

/** Todo lo que no es una pestaña, agrupado como los ajustes de iOS y Android. */
export default function Reserva() {
  const { t, idioma } = useIdioma();
  const { top } = useSafeAreaInsets();
  const { tipo, cabana } = useVisita();
  const { mostrar } = useMensajes();
  const ir = (destino: Href) => () => router.push(destino);

  const grupos: Fila[][] = [
    [
      ...(tipo === 'huesped' ? [{
        icono: 'bed-outline' as Icono, titulo: cabana ? `${t.cabana.nombre} ${cabana}` : t.visita.leerQr,
        ir: () => (cabana ? router.push({ pathname: '/cabana/[numero]', params: { numero: String(cabana) } }) : router.navigate({ pathname: '/camara', params: { modo: 'qr' } })),
      }] : []),
      { icono: 'bag-check-outline', titulo: t.consejos.titulo, ir: ir('/consejos') },
      { icono: 'call-outline', titulo: t.grupos.seguridad, valor: '911', ir: ir('/seguridad') },
    ],
    [
      { icono: 'people-outline', titulo: t.grupos.quienes, ir: ir({ pathname: '/info/[id]', params: { id: 'quienes' } }) },
      { icono: 'home-outline', titulo: t.grupos.comunidad, ir: ir({ pathname: '/info/[id]', params: { id: 'comunidad' } }) },
    ],
    [
      { icono: 'heart-outline', titulo: t.donar.boton, ir: ir('/donar') },
      { icono: 'bed-outline', titulo: t.airbnb.boton, ir: () => (AIRBNB ? Linking.openURL(AIRBNB) : mostrar(t.airbnb.pronto)) },
    ],
    [
      { icono: 'person-outline', titulo: t.visita.cambiar, valor: tipo === 'huesped' ? t.visita.hospedo : t.visita.visito, ir: ir('/visita') },
      { icono: 'globe-outline', titulo: t.idioma.cambiar, valor: IDIOMAS.find((i) => i.codigo === idioma)?.nombre.replace(/（.*）/, ''), ir: ir('/idioma') },
    ],
    ...(REGISTRO_ACTIVO ? [[{ icono: 'location-outline' as Icono, titulo: 'Marcar puntos del mapa', ir: ir('/registro') }]] : []),
  ];

  return (
    <ScrollView contentContainerStyle={[e.pagina, { paddingTop: top + 16 }]}>
      <Aparece style={e.cabecera}>
        <Image source={require('../../../assets/logo.png')} style={e.logo} contentFit="contain" accessible={false} />
        <View style={{ flex: 1 }}>
          <Text style={e.nombre} accessibilityRole="header">{t.inicio.sobre} {RESERVAS[0].nombre}</Text>
          <Text style={e.valor}>{RESERVAS[0].lugar}</Text>
        </View>
      </Aparece>
      {grupos.map((g, i) => (
        <Aparece key={i} i={i + 1} style={e.lista}>
          {g.map((f) => (
            <Pressable key={f.titulo} accessibilityRole="button" onPress={f.ir} style={({ pressed }) => [e.fila, pressed && { backgroundColor: color.salvia }]}>
              <Ionicons name={f.icono} size={22} color={color.tenue} />
              <View style={e.filaCuerpo}>
                <Text style={e.titulo}>{f.titulo}</Text>
                {f.valor ? <Text style={e.valor}>{f.valor}</Text> : null}
                <Ionicons name="chevron-forward" size={17} color={color.tenue} />
              </View>
            </Pressable>
          ))}
        </Aparece>
      ))}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 20, paddingBottom: 32 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 4, paddingBottom: 4 },
  logo: { width: 60, height: 60 },
  nombre: { fontSize: 22, lineHeight: 28, fontFamily: letra.titulo, color: color.bosque },
  lista: { backgroundColor: color.hielo, borderRadius: radio, overflow: 'hidden', paddingVertical: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingLeft: 16 },
  filaCuerpo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingRight: 16 },
  titulo: { flex: 1, fontSize: 16, color: color.tinta },
  valor: { fontSize: 14, color: color.tenue },
});
