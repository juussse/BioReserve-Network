import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAdmin } from '../../admin/AdminContexto';
import { type Empleado, listarEmpleados } from '../../admin/cuentas';
import { Boton } from '../../componentes/ui';
import { color, radio } from '../../lib/tema';

export default function Empleados() {
  const { sesion } = useAdmin();
  const [lista, setLista] = useState<Empleado[] | null>(null);
  const [error, setError] = useState('');
  const id = sesion?.id;

  useFocusEffect(useCallback(() => {
    if (id) listarEmpleados(id).then(setLista).catch(() => setError('No se pudo leer la lista de empleados.'));
  }, [id]));

  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <Boton icono="person-add" texto="Registrar empleado" onPress={() => router.push({ pathname: '/admin/empleado/[id]', params: { id: 'nuevo' } })} />
      <Text style={e.texto}>Los empleados pueden grabar rutas y marcar lugares en este teléfono. No pueden registrar a nadie ni cambiar lo que grabó otra persona.</Text>
      {error ? <Text style={{ color: '#B3361F' }}>{error}</Text> : null}
      {lista?.length === 0 ? <Text style={e.texto}>Aún no hay empleados registrados.</Text> : null}
      {lista?.length ? (
        <View style={e.lista}>
          {lista.map((x, i) => (
            <Pressable key={x.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/admin/empleado/[id]', params: { id: x.id } })} style={[e.fila, i > 0 && e.linea]}>
              <Ionicons name="person" size={22} color={color.hoja} />
              <View style={{ flex: 1 }}>
                <Text style={e.nombre}>{x.nombre}</Text>
                <Text style={e.detalle}>{x.usuario}{x.temporal ? ', falta su primera entrada' : ''}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={color.tenue} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 14, paddingBottom: 40 },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  lista: { backgroundColor: color.papel, borderRadius: radio, borderWidth: 1, borderColor: color.linea, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 60 },
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  nombre: { fontSize: 17, color: color.tinta },
  detalle: { fontSize: 14, lineHeight: 20, color: color.tenue },
});
