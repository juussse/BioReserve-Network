import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aviso, Boton } from '../../componentes/ui';
import { APARTADOS } from '../../contenido/bienvenida';
import { FOTOS } from '../../contenido/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { validarCabana } from '../../lib/qr';
import { color, radio } from '../../lib/tema';

export default function Bienvenida() {
  const { numero } = useLocalSearchParams<{ numero: string }>();
  const { bottom } = useSafeAreaInsets();
  const cabana = validarCabana(numero);
  const t = useTextos();
  const cerrar = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (cabana === null) {
    return (
      <View style={[e.cuerpo, { flex: 1, justifyContent: 'center' }]}>
        <Text style={e.titulo}>{t.cabana.noExiste}</Text>
        <Text style={e.texto}>{t.cabana.revisa}</Text>
        <Boton texto={t.volver} onPress={cerrar} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        <Image source={FOTOS.flor} accessibilityLabel={t.fotos.flor} style={{ height: 180 }} contentFit="cover" />
        <View style={e.cuerpo}>
          <View style={e.saludo}>
            <View style={{ flex: 1 }}>
              <Text style={e.titulo} accessibilityRole="header">{t.cabana.bienvenido}</Text>
              <Text style={e.texto}>{t.cabana.lee}</Text>
            </View>
            <View style={e.placa} accessible accessibilityLabel={`${t.cabana.nombre} ${cabana}`}>
              <Text style={e.placaTexto}>{t.cabana.nombre}</Text>
              <Text style={e.placaNumero}>{cabana}</Text>
            </View>
          </View>

          {APARTADOS.map(({ id, icono }) => ({ id, icono, ...t.apartados[id] })).map((a) => (
            <View key={a.id} style={e.apartado}>
              <View style={e.fila}>
                <Ionicons name={a.icono} size={22} color={color.hoja} />
                <Text style={e.subtitulo} accessibilityRole="header">{a.titulo}</Text>
              </View>
              {a.puntos.map((p) => (
                <View key={p} style={e.punto}>
                  <View style={e.marca} />
                  <Text style={[e.texto, { flex: 1 }]}>{p}</Text>
                </View>
              ))}
              {a.pendiente ? <Aviso icono="time-outline" texto={`${t.porConfirmar} ${a.pendiente}`} /> : null}
            </View>
          ))}

          <View style={[e.apartado, { borderColor: '#D9917F' }]}>
            <View style={e.fila}>
              <Ionicons name="medkit-outline" size={22} color="#B3361F" />
              <Text style={e.subtitulo} accessibilityRole="header">{t.cabana.emergencia}</Text>
            </View>
            <Text style={e.texto}>{t.cabana.emergenciaTexto(cabana)}</Text>
            <Boton icono="call" texto={t.cabana.llamar} onPress={() => Linking.openURL('tel:911')} />
            <Aviso icono="time-outline" texto={`${t.porConfirmar} ${t.cabana.emergenciaPendiente}`} />
          </View>
        </View>
      </ScrollView>
      <View style={[e.pie, { paddingBottom: 12 + bottom }]}>
        <Boton tipo="donar" texto={t.cabana.entendido} onPress={cerrar} />
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 20, gap: 18 },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  titulo: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  placa: { minWidth: 88, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radio, alignItems: 'center', backgroundColor: color.bosque },
  placaTexto: { fontSize: 14, color: color.salvia },
  placaNumero: { fontSize: 34, lineHeight: 40, fontWeight: '800', color: color.flor },
  apartado: { gap: 12, padding: 16, borderRadius: radio, borderWidth: 1, borderColor: color.linea, backgroundColor: color.papel },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  subtitulo: { fontSize: 19, fontWeight: '800', color: color.tinta },
  punto: { flexDirection: 'row', gap: 12 },
  marca: { width: 8, height: 8, borderRadius: 4, marginTop: 8, backgroundColor: color.hoja },
  pie: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: color.papel, borderTopWidth: 1, borderTopColor: color.linea },
});
