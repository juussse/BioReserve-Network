import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aviso, Boton } from '../../componentes/ui';
import { APARTADOS } from '../../contenido/bienvenida';
import { FOTOS } from '../../contenido/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { validarCabana } from '../../lib/qr';
import { color, letra, radio } from '../../lib/tema';
import { Emergencia } from '../../visita/Emergencia';
import { useVisita } from '../../visita/VisitaContexto';

export default function Bienvenida() {
  const { numero } = useLocalSearchParams<{ numero: string }>();
  const { bottom } = useSafeAreaInsets();
  const cabana = validarCabana(numero);
  const t = useTextos();
  const visita = useVisita();
  const { ponerCabana } = visita;
  const nueva = cabana !== null && !visita.cargando && visita.cabana !== cabana;
  useEffect(() => { if (nueva) ponerCabana(cabana); }, [nueva, cabana, ponerCabana]);

  // Desde la cámara vuelve a Inicio, donde queda la tarjeta de la cabaña.
  const cerrar = () => { if (router.canGoBack()) router.back(); router.navigate('/'); };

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

          <Emergencia />
        </View>
      </ScrollView>
      <View style={[e.pie, { paddingBottom: 12 + bottom }]}>
        <Boton texto={t.cabana.entendido} onPress={cerrar} />
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 20, gap: 18 },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  titulo: { fontSize: 26, lineHeight: 32, fontFamily: letra.titulo, color: color.bosque },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  placa: { minWidth: 88, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radio, alignItems: 'center', backgroundColor: color.cielo },
  placaTexto: { fontSize: 14, fontWeight: '600', color: color.bosque },
  placaNumero: { fontSize: 34, lineHeight: 40, fontFamily: letra.titulo, color: color.bosque },
  apartado: { gap: 12, padding: 16, borderRadius: radio, borderWidth: 1, borderColor: color.linea, backgroundColor: color.papel },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  subtitulo: { fontSize: 19, fontFamily: letra.titulo, color: color.tinta },
  punto: { flexDirection: 'row', gap: 12 },
  marca: { width: 8, height: 8, borderRadius: 4, marginTop: 8, backgroundColor: color.hoja },
  pie: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: color.papel, borderTopWidth: 1, borderTopColor: color.linea },
});
