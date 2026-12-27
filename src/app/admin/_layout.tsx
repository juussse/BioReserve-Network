import { Stack } from 'expo-router';

import { useAdmin } from '../../admin/AdminContexto';
import { color } from '../../lib/tema';

export default function DisenoAdmin() {
  const { sesion } = useAdmin();
  return (
    <Stack screenOptions={{ headerTintColor: color.bosque, headerStyle: { backgroundColor: color.papel }, headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: color.fondo } }}>
      <Stack.Screen name="index" options={{ title: 'Personal de la reserva' }} />
      <Stack.Protected guard={sesion !== null}>
        <Stack.Screen name="grabar" options={{ title: 'Grabar ruta' }} />
        <Stack.Screen name="lugar" options={{ title: 'Marcar lugar' }} />
        <Stack.Screen name="ruta/[id]" options={{ title: 'Datos de la ruta' }} />
      </Stack.Protected>
      <Stack.Protected guard={sesion?.rol === 'admin'}>
        <Stack.Screen name="empleados" options={{ title: 'Empleados' }} />
        <Stack.Screen name="empleado/[id]" options={{ title: 'Empleado' }} />
      </Stack.Protected>
    </Stack>
  );
}
