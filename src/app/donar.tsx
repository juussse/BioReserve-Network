import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BotonVolver, FotoSuave } from '../componentes/Portada';
import { useMensajes } from '../componentes/Mensajes';
import { Aparece, Boton, type Icono, Tarjeta } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { useBlog } from '../lib/BlogContexto';
import { DONAR } from '../lib/config';
import { color, letra } from '../lib/tema';

const ICONOS: Icono[] = ['leaf-outline', 'book-outline', 'search-outline', 'heart-outline'];

export default function Donar() {
  const { conectado } = useBlog();
  const t = useTextos();
  const { mostrar } = useMensajes();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <FotoSuave foto="coaties" alto={350} encuadre={{ left: '46%', top: '60%' }} />
        <View style={e.cuerpo}>
          <Aparece><Text style={e.titulo} accessibilityRole="header">{t.donar.titulo}</Text></Aparece>
          <Aparece i={1}><Text style={e.texto}>{t.donar.texto}</Text></Aparece>
          <View style={e.cuadricula}>
            {t.donar.apoyos.map((a, i) => (
              <Tarjeta key={a} i={i + 2} style={e.apoyo}>
                <Ionicons name={ICONOS[i]} size={24} color={color.hoja} />
                <Text style={e.apoyoTexto}>{a}</Text>
              </Tarjeta>
            ))}
          </View>
          <Boton texto={t.donar.paypal} onPress={() => (conectado ? Linking.openURL(DONAR) : mostrar(t.donar.sinRed))} />
          <Text style={e.nota}>{t.donar.nota}</Text>
        </View>
      </ScrollView>
      <BotonVolver />
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { paddingHorizontal: 20, gap: 16 },
  titulo: { fontSize: 34, lineHeight: 40, fontFamily: letra.titulo, color: color.bosque },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  apoyo: { flexBasis: '46%', flexGrow: 1, borderRadius: 12, overflow: 'hidden', padding: 12, gap: 10, minHeight: 56, flexDirection: 'row', alignItems: 'center' },
  apoyoTexto: { flex: 1, fontSize: 15, lineHeight: 20, color: color.tinta },
  nota: { fontSize: 15, lineHeight: 21, color: color.tenue },
});
