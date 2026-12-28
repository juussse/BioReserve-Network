import { Stack } from 'expo-router';

import { color, letra } from '../../lib/tema';

export default function DisenoRegistro() {
  return (
    <Stack screenOptions={{ headerTintColor: color.bosque, headerStyle: { backgroundColor: color.papel }, headerTitleStyle: { fontFamily: letra.medio }, headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: color.fondo } }}>
      <Stack.Screen name="index" options={{ title: 'Puntos del mapa' }} />
      <Stack.Screen name="lugar" options={{ title: 'Marcar punto' }} />
    </Stack>
  );
}
