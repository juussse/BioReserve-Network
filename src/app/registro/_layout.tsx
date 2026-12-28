import { Stack } from 'expo-router';

import { color, letra } from '../../lib/tema';

export default function DisenoRegistro() {
  return (
    <Stack screenOptions={{ headerTintColor: color.bosque, headerStyle: { backgroundColor: color.papel }, headerTitleStyle: { fontFamily: letra.medio }, headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: color.fondo } }}>
      <Stack.Screen name="index" options={{ title: 'Registrar rutas' }} />
      <Stack.Screen name="grabar" options={{ title: 'Grabar ruta' }} />
      <Stack.Screen name="lugar" options={{ title: 'Marcar lugar' }} />
      <Stack.Screen name="ruta/[id]" options={{ title: 'Datos de la ruta' }} />
    </Stack>
  );
}
