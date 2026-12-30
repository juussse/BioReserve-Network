import { Stack } from 'expo-router';
import { Platform } from 'react-native';

import { color, letra } from '../../lib/tema';

export default function DisenoRegistro() {
  return (
    <Stack screenOptions={{ headerTintColor: color.bosque, headerStyle: { backgroundColor: color.fondo }, headerShadowVisible: false, animation: Platform.OS === 'android' ? 'ios_from_right' : 'default', headerTitleStyle: { fontFamily: letra.medio }, headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: color.fondo } }}>
      <Stack.Screen name="index" options={{ title: 'Puntos y senderos' }} />
      <Stack.Screen name="lugar" options={{ title: 'Marcar punto' }} />
      <Stack.Screen name="sendero" options={{ title: 'Grabar sendero', gestureEnabled: false }} />
      <Stack.Screen name="ajustar" options={{ title: 'Ajustar el mapa' }} />
    </Stack>
  );
}
