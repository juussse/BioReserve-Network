import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BotonAirbnb } from '../../componentes/BotonAirbnb';
import { Boton, type Icono } from '../../componentes/ui';
import { GRUPOS } from '../../contenido/secciones';
import { useTextos } from '../../idioma/IdiomaContexto';
import { REGISTRO_ACTIVO } from '../../lib/config';
import { color, letra, sombra } from '../../lib/tema';

export default function Reserva() {
  const t = useTextos();
  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <View style={e.lista}>
        {([['paw-outline', t.fauna.titulo, '/fauna'], ['bag-check-outline', t.consejos.titulo, '/consejos']] as [Icono, string, '/fauna' | '/consejos'][]).map(([icono, texto, destino], i) => (
          <Pressable key={destino} accessibilityRole="button" onPress={() => router.push(destino)} style={({ pressed }) => [e.fila, i > 0 && e.separador, pressed && { backgroundColor: color.salvia }]}>
            <Ionicons name={icono} size={22} color={color.hoja} />
            <Text style={e.titulo}>{texto}</Text>
            <Ionicons name="chevron-forward" size={18} color={color.tenue} />
          </Pressable>
        ))}
      </View>
      {GRUPOS.map((g) => (
        <View key={g.id} style={{ gap: 10 }}>
          <Text style={e.grupo} accessibilityRole="header">{t.grupos[g.id]}</Text>
          <View style={e.lista}>
            {g.secciones.map((s, i) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                onPress={() => (s.id === 'emergencia' ? router.push('/seguridad') : router.push({ pathname: '/seccion/[id]', params: { id: s.id } }))}
                style={({ pressed }) => [e.fila, i > 0 && e.separador, pressed && { backgroundColor: color.salvia }]}>
                <Ionicons name={`${s.icono}-outline`} size={22} color={color.hoja} />
                <Text style={e.titulo}>{t.secciones[s.id].titulo}</Text>
                <Ionicons name="chevron-forward" size={18} color={color.tenue} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <View style={e.lista}>
        <Pressable accessibilityRole="button" onPress={() => router.push('/visita')} style={e.fila}>
          <Ionicons name="person-outline" size={22} color={color.hoja} />
          <Text style={e.titulo}>{t.visita.cambiar}</Text>
          <Ionicons name="chevron-forward" size={18} color={color.tenue} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/idioma')} style={[e.fila, e.separador]}>
          <Ionicons name="globe-outline" size={22} color={color.hoja} />
          <Text style={e.titulo}>{t.idioma.cambiar}</Text>
          <Ionicons name="chevron-forward" size={18} color={color.tenue} />
        </Pressable>
      </View>
      <BotonAirbnb />
      <Boton tipo="contorno" texto={t.donar.boton} onPress={() => router.push('/donar')} />
      {REGISTRO_ACTIVO ? <Boton icono="location" texto="Marcar puntos del mapa" onPress={() => router.push('/registro')} /> : null}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 24, paddingBottom: 32 },
  grupo: { fontSize: 21, fontFamily: letra.medio, color: color.bosque },
  lista: { backgroundColor: color.papel, ...sombra },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54, paddingHorizontal: 16, paddingVertical: 12 },
  separador: { borderTopWidth: 1, borderTopColor: color.linea },
  titulo: { flex: 1, fontSize: 17, color: color.tinta },
});
