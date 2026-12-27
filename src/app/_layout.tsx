import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { RegistroProvider } from '../registro/RegistroContexto';
import { BlogProvider } from '../lib/BlogContexto';
import { REGISTRO_ACTIVO } from '../lib/config';
import { color } from '../lib/tema';

export default function Raiz() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RegistroProvider>
      <BlogProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerTintColor: color.bosque,
            headerStyle: { backgroundColor: color.papel },
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: color.fondo },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="entrada/[id]" options={{ title: 'Blog' }} />
          <Stack.Screen name="seccion/[id]" options={{ title: '' }} />
          <Stack.Protected guard={REGISTRO_ACTIVO}>
            <Stack.Screen name="registro" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Screen name="donar" options={{ title: 'Donar' }} />
        </Stack>
      </BlogProvider>
      </RegistroProvider>
    </GestureHandlerRootView>
  );
}
