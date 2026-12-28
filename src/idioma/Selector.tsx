import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '../componentes/ui';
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
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: color.fondo }} contentContainerStyle={[e.pagina, { paddingTop: top + 32, paddingBottom: bottom + 24 }]}>
      <Image source={require('../../assets/logo.png')} style={e.logo} contentFit="contain" />
      <Text style={e.titulo} accessibilityRole="header">{t.idioma.titulo}</Text>
      <ListaIdiomas onElegir={previsualizar} />
      <Text style={e.nota}>{t.idioma.nota}</Text>
      <Boton texto={t.idioma.continuar} onPress={() => elegir(idioma)} />
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 20 },
  logo: { width: 132, height: 132, alignSelf: 'center' },
  titulo: { fontSize: 27, lineHeight: 33, fontFamily: letra.titulo, textAlign: 'center', color: color.bosque },
  nota: { fontSize: 15, lineHeight: 21, textAlign: 'center', color: color.tenue },
  lista: { backgroundColor: color.papel, borderRadius: radio, borderWidth: 1, borderColor: color.linea, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 58, paddingHorizontal: 18 },
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  nombre: { fontSize: 18, color: color.tinta },
});
