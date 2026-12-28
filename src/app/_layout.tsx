import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { RegistroProvider } from '../registro/RegistroContexto';
import { IdiomaProvider, useIdioma } from '../idioma/IdiomaContexto';
import { PrimeraVez } from '../idioma/Selector';
import { BlogProvider } from '../lib/BlogContexto';
import { REGISTRO_ACTIVO } from '../lib/config';
import { color } from '../lib/tema';

export default function Raiz() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <IdiomaProvider>
        <RegistroProvider>
          <BlogProvider>
            <StatusBar style="auto" />
            <Navegacion />
          </BlogProvider>
        </RegistroProvider>
      </IdiomaProvider>
    </GestureHandlerRootView>
  );
}

function Navegacion() {
  const { t, elegido, cargando } = useIdioma();
  if (cargando) return null;
  if (!elegido) return <PrimeraVez />;
  return (
    <Stack
      screenOptions={{
        headerTintColor: color.bosque,
        headerStyle: { backgroundColor: color.papel },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: color.fondo },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="entrada/[id]" options={{ title: t.pestanas.blog }} />
      <Stack.Screen name="seccion/[id]" options={{ title: '' }} />
      <Stack.Protected guard={REGISTRO_ACTIVO}>
        <Stack.Screen name="registro" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Screen name="cabana/[numero]" options={{ title: t.cabana.pantalla, presentation: 'modal' }} />
      <Stack.Screen name="donar" options={{ title: t.donar.boton }} />
      <Stack.Screen name="idioma" options={{ title: t.idioma.cambiar }} />
    </Stack>
  );
}
