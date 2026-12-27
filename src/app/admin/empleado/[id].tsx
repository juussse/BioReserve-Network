import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useAdmin } from '../../../admin/AdminContexto';
import { type Empleado, ErrorCuenta, listarEmpleados, quitarEmpleado, registrarEmpleado, restablecerEmpleado } from '../../../admin/cuentas';
import { BotonBorrar, Campo } from '../../../componentes/formulario';
import { Boton } from '../../../componentes/ui';
import { color } from '../../../lib/tema';

export default function PantallaEmpleado() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sesion } = useAdmin();
  const nuevo = id === 'nuevo';
  const admin = sesion?.id ?? '';
  const [empleado, setEmpleado] = useState<Empleado | null>(null);
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!nuevo) listarEmpleados(admin).then((l) => setEmpleado(l.find((x) => x.id === id) ?? null)).catch(() => setError('No se pudo leer el empleado.'));
  }, [admin, id, nuevo]);

  const hacer = async (accion: () => Promise<void>) => {
    setError('');
    try {
      await accion();
      router.back();
    } catch (x) {
      setError(x instanceof ErrorCuenta ? x.message : 'No se pudo guardar en este teléfono.');
    }
  };

  if (!nuevo && !empleado) return error ? <Text style={[e.texto, { padding: 24 }]}>{error}</Text> : null;
  return (
    <ScrollView contentContainerStyle={e.pagina} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Stack.Screen options={{ title: nuevo ? 'Registrar empleado' : empleado!.nombre }} />
      {nuevo ? (
        <>
          <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} maxLength={40} autoComplete="off" />
          <Campo etiqueta="Usuario" value={usuario} onChangeText={setUsuario} autoCapitalize="none" autoCorrect={false} autoComplete="off" maxLength={20} />
        </>
      ) : <Text style={e.texto}>Usuario: {empleado!.usuario}</Text>}
      <Campo etiqueta="Contraseña temporal" value={clave} onChangeText={setClave} autoCapitalize="none" autoCorrect={false} autoComplete="off" />
      <Text style={e.nota}>Dásela al empleado en persona. La app le pedirá cambiarla cuando entre.</Text>
      {error ? <Text style={e.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
      <Boton icono="checkmark" texto={nuevo ? 'Registrar' : 'Restablecer contraseña'} onPress={() => hacer(() => (nuevo ? registrarEmpleado(admin, nombre, usuario, clave) : restablecerEmpleado(admin, id, clave)))} />
      {nuevo ? null : <BotonBorrar texto="Quitar empleado" confirmar="Sí, quitar; sus rutas se conservan" onPress={() => hacer(() => quitarEmpleado(admin, id))} />}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 18, paddingBottom: 40 },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  nota: { fontSize: 15, lineHeight: 21, color: color.tenue, marginTop: -8 },
  error: { fontSize: 15, fontWeight: '600', color: '#B3361F' },
});
