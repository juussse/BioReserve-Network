import { Signika_600SemiBold } from '@expo-google-fonts/signika/600SemiBold';
import { Signika_700Bold } from '@expo-google-fonts/signika/700Bold';
import { useFonts } from 'expo-font';
import { router, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { BienvenidaProvider, useBienvenida } from '../bienvenida/BienvenidaContexto';
import { ElegirReserva } from '../bienvenida/ElegirReserva';
import { Recomendaciones } from '../bienvenida/Recomendaciones';
import { AvistamientosProvider } from '../especies/AvistamientosContexto';
import { RegistroProvider } from '../registro/RegistroContexto';
import { IdiomaProvider, useIdioma } from '../idioma/IdiomaContexto';
import { PrimeraVez } from '../idioma/Selector';
import { BlogProvider } from '../lib/BlogContexto';
import { REGISTRO_ACTIVO } from '../lib/config';
import { color, letra } from '../lib/tema';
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
                  <StatusBar style="dark" />
                  <Navegacion />
                </BlogProvider>
              </RegistroProvider>
            </AvistamientosProvider>
          </BienvenidaProvider>
        </VisitaProvider>
      </IdiomaProvider>
    </GestureHandlerRootView>
  );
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

  if (!listo) return null;
  if (!elegido) return <PrimeraVez />;
  if (preguntar) {
    if (inicio.reserva === null) return <ElegirReserva onElegir={inicio.elegirReserva} />;
    if (visita.tipo === null) return <PreguntaVisita onElegir={visita.elegirTipo} />;
    return <Recomendaciones boton={t.consejos.empezar} onListo={() => { setEscanear(visita.tipo === 'huesped' && visita.cabana === null); inicio.verConsejos(); }} />;
  }
  return (
    <Stack
      screenOptions={{
        headerTintColor: color.bosque,
        headerStyle: { backgroundColor: color.papel },
        headerTitleStyle: { fontFamily: letra.medio },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: color.fondo },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="entrada/[id]" options={{ title: t.pestanas.blog }} />
      <Stack.Screen name="seccion/[id]" options={{ title: '' }} />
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
      <Stack.Screen name="seguridad" options={{ title: '' }} />
    </Stack>
  );
}
