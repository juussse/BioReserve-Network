import { Signika_600SemiBold } from '@expo-google-fonts/signika/600SemiBold';
import { Signika_700Bold } from '@expo-google-fonts/signika/700Bold';
import { useFonts } from 'expo-font';
import { router, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';

import { BienvenidaProvider, useBienvenida } from '../bienvenida/BienvenidaContexto';
import { ElegirReserva } from '../bienvenida/ElegirReserva';
import { Recomendaciones } from '../bienvenida/Recomendaciones';
import { MensajesProvider } from '../componentes/Mensajes';
import { Presentacion } from '../componentes/Presentacion';
import { AvistamientosProvider } from '../especies/AvistamientosContexto';
import { IdiomaProvider, useIdioma } from '../idioma/IdiomaContexto';
import { PrimeraVez } from '../idioma/Selector';
import { BlogProvider } from '../lib/BlogContexto';
import { REGISTRO_ACTIVO } from '../lib/config';
import { color, letra } from '../lib/tema';
import { RegistroProvider } from '../registro/RegistroContexto';
import { PreguntaVisita } from '../visita/Pregunta';
import { useVisita, VisitaProvider } from '../visita/VisitaContexto';

export default function Raiz() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <IdiomaProvider>
        <VisitaProvider>
          <BienvenidaProvider>
            <AvistamientosProvider>
              <RegistroProvider>
                <BlogProvider>
                  <MensajesProvider>
                    <StatusBar style="dark" />
                    <Navegacion />
                  </MensajesProvider>
                </BlogProvider>
              </RegistroProvider>
            </AvistamientosProvider>
          </BienvenidaProvider>
        </VisitaProvider>
      </IdiomaProvider>
    </GestureHandlerRootView>
  );
}

/** Cada paso de la primera vez entra deslizándose desde la derecha, como una pantalla nueva. */
function Paso({ id, children }: { id: string; children: React.ReactNode }) {
  return <Animated.View key={id} entering={FadeInRight.duration(280)} style={{ flex: 1 }}>{children}</Animated.View>;
}

function Navegacion() {
  const { t, elegido, cargando } = useIdioma();
  const visita = useVisita();
  // Si la fuente no carga, la app sigue con la del teléfono.
  const [fuenteLista, fallaFuente] = useFonts({ Signika_600SemiBold, Signika_700Bold });
  const ruta = usePathname();
  const inicio = useBienvenida();
  const [escanear, setEscanear] = useState(false);
  // Quien abre la app con el QR de su cabaña ya dijo dónde está y que se hospeda.
  const conQr = ruta.startsWith('/cabana/');
  const preguntar = !conQr && (inicio.reserva === null || visita.tipo === null || !inicio.consejos);
  const listo = (fuenteLista || !!fallaFuente) && !cargando && !visita.cargando && !inicio.cargando;
  const dentro = listo && elegido && !preguntar;

  const { completar } = inicio;
  const saltar = dentro && conQr && (inicio.reserva === null || !inicio.consejos);
  useEffect(() => { if (saltar) completar(); }, [saltar, completar]);

  useEffect(() => {
    if (!dentro || !escanear) return;
    // Espera a que la navegación esté montada después de las preguntas.
    const reloj = setTimeout(() => { router.navigate({ pathname: '/camara', params: { modo: 'qr' } }); setEscanear(false); }, 0);
    return () => clearTimeout(reloj);
  }, [dentro, escanear]);

  let contenido: React.ReactNode = null;
  if (!listo) contenido = null;
  else if (!elegido) contenido = <Paso id="idioma"><PrimeraVez /></Paso>;
  else if (preguntar && inicio.reserva === null) contenido = <Paso id="reserva"><ElegirReserva onElegir={inicio.elegirReserva} /></Paso>;
  else if (preguntar && visita.tipo === null) contenido = <Paso id="visita"><PreguntaVisita onElegir={visita.elegirTipo} /></Paso>;
  else if (preguntar) {
    contenido = (
      <Paso id="consejos">
        <Recomendaciones boton={t.consejos.empezar} onListo={() => { setEscanear(visita.tipo === 'huesped' && visita.cabana === null); inicio.verConsejos(); }} />
      </Paso>
    );
  } else {
    contenido = (
      <Animated.View entering={FadeIn.duration(260)} style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerTintColor: color.bosque,
            headerStyle: { backgroundColor: color.fondo },
            headerShadowVisible: false,
            headerTitleStyle: { fontFamily: letra.medio },
            headerLargeTitleStyle: { fontFamily: letra.medio, color: color.bosque },
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: color.fondo },
            animation: Platform.OS === 'android' ? 'ios_from_right' : 'default',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="entrada/[id]" options={{ title: t.pestanas.blog }} />
          <Stack.Screen name="blog" options={{ headerShown: false }} />
          <Stack.Screen name="info/[id]" options={{ headerShown: false }} />
          <Stack.Protected guard={REGISTRO_ACTIVO}>
            <Stack.Screen name="registro" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Screen name="cabana/[numero]" options={{ headerShown: false }} />
          <Stack.Screen name="donar" options={{ headerShown: false }} />
          <Stack.Screen name="especie/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="cuaderno/[id]" options={{ title: t.fauna.historial }} />
          <Stack.Screen name="consejos" options={{ headerShown: false }} />
          <Stack.Screen name="idioma" options={{ title: t.idioma.cambiar }} />
          <Stack.Screen name="visita" options={{ title: t.visita.cambiar }} />
          <Stack.Screen name="seguridad" options={{ title: t.grupos.seguridad, headerLargeTitle: true }} />
        </Stack>
      </Animated.View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.fondo }}>
      {contenido}
      <Presentacion listo={listo} />
    </View>
  );
}
