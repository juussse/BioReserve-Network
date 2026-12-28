import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ fade: true, duration: 200 });

/**
 * El logotipo al centro mientras carga la app. Toma el lugar de la pantalla de inicio del sistema,
 * que es igual, y se desvanece cuando todo está listo.
 */
export function Presentacion({ listo }: { listo: boolean }) {
  const [visible, setVisible] = useState(true);
  const quieto = useReducedMotion();
  const opacidad = useSharedValue(1);
  const escala = useSharedValue(1);

  useEffect(() => { SplashScreen.hideAsync().catch(() => {}); }, []);
  useEffect(() => {
    if (!listo) return;
    const curva = { duration: 520, easing: Easing.out(Easing.cubic) };
    opacidad.set(withDelay(350, withTiming(0, curva, (fin) => { 'worklet'; if (fin) scheduleOnRN(setVisible, false); })));
    if (!quieto) escala.set(withDelay(350, withTiming(1.06, curva)));
  }, [listo, quieto, opacidad, escala]);

  const fondo = useAnimatedStyle(() => ({ opacity: opacidad.get() }));
  const logo = useAnimatedStyle(() => ({ transform: [{ scale: escala.get() }] }));
  if (!visible) return null;
  return (
    <Animated.View pointerEvents={listo ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, e.fondo, fondo]}>
      <Animated.View style={logo}>
        <Image source={require('../../assets/logo.png')} style={e.logo} contentFit="contain" accessibilityLabel="BioReserva Cerro Hermoso" />
      </Animated.View>
    </Animated.View>
  );
}

const e = StyleSheet.create({
  fondo: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  logo: { width: 180, height: 180 },
});
