import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FotoSuave } from '../componentes/Portada';
import { Boton, entrada, Tocable } from '../componentes/ui';
import { color, letra, radio } from '../lib/tema';
import { type Idioma, IDIOMAS, useIdioma } from './IdiomaContexto';

export function ListaIdiomas({ onElegir }: { onElegir: (i: Idioma) => void }) {
  const { idioma } = useIdioma();
  return (
    <View style={e.lista} accessibilityRole="radiogroup">
      {IDIOMAS.map(({ codigo, nombre }, i) => (
        <Pressable key={codigo} accessibilityRole="radio" accessibilityState={{ checked: codigo === idioma }} onPress={() => onElegir(codigo)} style={[e.fila, i > 0 && e.linea, codigo === idioma && { backgroundColor: color.salvia }]}>
          <Text style={[e.nombre, codigo === idioma && { fontWeight: '700' }]}>{nombre}</Text>
          {codigo === idioma ? <Ionicons name="checkmark-circle" size={24} color={color.hoja} /> : null}
        </Pressable>
      ))}
    </View>
  );
}

/** Primera pantalla la primera vez que se abre la app. */
export function PrimeraVez() {
  const { idioma, t, previsualizar, elegir } = useIdioma();
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: color.fondo }} contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom + 20 }}>
      <FotoSuave foto="laguna" alto={300} encuadre={{ left: '38%', top: '50%' }} />
      <View style={e.sello}><Image source={require('../../assets/logo.png')} style={e.logo} contentFit="contain" /></View>
      <View style={e.cuerpo}>
        <View style={{ gap: 4 }}>
          <Text style={e.titulo} accessibilityRole="header">{t.idioma.titulo}</Text>
          <Text style={e.nota}>{t.idioma.nota}</Text>
        </View>
        <View style={e.cuadricula} accessibilityRole="radiogroup">
          {IDIOMAS.map(({ codigo, nombre }, i) => (
            <Tocable key={codigo} entering={entrada(i)} accessibilityRole="radio" accessibilityState={{ checked: codigo === idioma }} accessibilityLabel={nombre} onPress={() => previsualizar(codigo)} style={[e.opcion, codigo === idioma && { backgroundColor: color.cielo }]}>
              <Text style={[e.opcionTexto, codigo === idioma && { fontWeight: '700' }]}>{nombre.replace(/（.*）/, '')}</Text>
            </Tocable>
          ))}
          {IDIOMAS.length % 2 ? <View style={{ flexBasis: '46%', flexGrow: 1 }} /> : null}
        </View>
        <View style={{ flex: 1 }} />
        <Boton texto={t.idioma.continuar} onPress={() => elegir(idioma)} />
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  sello: { alignSelf: 'center', width: 112, height: 112, borderRadius: 56, marginTop: -72, alignItems: 'center', justifyContent: 'center', backgroundColor: color.papel },
  logo: { width: 104, height: 104 },
  cuerpo: { flexGrow: 1, padding: 20, paddingTop: 16, gap: 20 },
  titulo: { fontSize: 31, lineHeight: 37, fontFamily: letra.titulo, textAlign: 'center', color: color.bosque },
  nota: { fontSize: 16, lineHeight: 22, textAlign: 'center', color: color.tenue },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  opcion: { flexBasis: '46%', flexGrow: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', backgroundColor: color.hielo, borderRadius: radio },
  opcionTexto: { fontSize: 17, fontWeight: '500', color: color.bosque },
  lista: { backgroundColor: color.hielo, borderRadius: radio, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 58, paddingHorizontal: 18 },
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  nombre: { fontSize: 18, color: color.tinta },
});
