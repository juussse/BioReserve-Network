import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Boton } from '../../componentes/ui';
import { GRUPOS } from '../../contenido/secciones';
import { color, radio } from '../../lib/tema';

export default function Reserva() {
  return (
    <ScrollView contentContainerStyle={e.pagina}>
      {GRUPOS.map((g) => (
        <View key={g.titulo} style={{ gap: 10 }}>
          <Text style={e.grupo} accessibilityRole="header">{g.titulo}</Text>
          <View style={e.lista}>
            {g.secciones.map((s, i) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/seccion/[id]', params: { id: s.id } })}
                style={({ pressed }) => [e.fila, i > 0 && e.separador, pressed && { backgroundColor: color.salvia }]}>
                <Ionicons name={`${s.icono}-outline`} size={22} color={color.hoja} />
                <Text style={e.titulo}>{s.titulo}</Text>
                <Ionicons name="chevron-forward" size={18} color={color.tenue} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <Boton tipo="donar" icono="heart" texto="Donar" onPress={() => router.push('/donar')} />
      <Pressable accessibilityRole="button" onPress={() => router.push('/admin')} style={e.admin}>
        <Ionicons name="lock-closed-outline" size={16} color={color.tenue} />
        <Text style={e.adminTexto}>Personal de la reserva</Text>
      </Pressable>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 24, paddingBottom: 32 },
  grupo: { fontSize: 19, fontWeight: '800', color: color.tinta },
  lista: { backgroundColor: color.papel, borderRadius: radio, borderWidth: 1, borderColor: color.linea, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54, paddingHorizontal: 16, paddingVertical: 12 },
  separador: { borderTopWidth: 1, borderTopColor: color.linea },
  admin: { flexDirection: 'row', gap: 8, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  adminTexto: { fontSize: 15, color: color.tenue },
  titulo: { flex: 1, fontSize: 17, color: color.tinta },
});
