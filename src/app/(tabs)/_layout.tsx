import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color } from '../../lib/tema';

/** Alto de la barra inferior sin el margen del sistema. Los avisos se colocan encima. */
export const ALTO_BARRA = 80;

/** Ícono con la píldora de Material 3 detrás: crece a lo ancho al elegir la pestaña. */
function Pildora({ activo, inactivo, focused }: { activo: Icono; inactivo: Icono; focused: boolean }) {
  const quieto = useReducedMotion();
  const ancho = useSharedValue(focused ? 1 : 0);
  useEffect(() => { ancho.set(quieto ? (focused ? 1 : 0) : withTiming(focused ? 1 : 0, { duration: 220 })); }, [focused, quieto, ancho]);
  const fondo = useAnimatedStyle(() => ({ opacity: ancho.get(), transform: [{ scaleX: 0.4 + 0.6 * ancho.get() }] }));
  return (
    <View style={e.icono}>
      <Animated.View style={[e.pildora, fondo]} />
      <Ionicons name={focused ? activo : inactivo} size={22} color={focused ? color.bosque : color.tenue} />
    </View>
  );
}

const icono = (activo: Icono, inactivo: Icono) =>
  function IconoPestana({ focused }: { focused: boolean }) {
    return <Pildora activo={activo} inactivo={inactivo} focused={focused} />;
  };

function Etiqueta({ focused, children }: { focused: boolean; children: string }) {
  return <Text numberOfLines={1} style={[e.etiqueta, focused && e.elegida]}>{children}</Text>;
}

export default function Pestanas() {
  const { bottom } = useSafeAreaInsets();
  const { pestanas, fauna } = useTextos();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarActiveTintColor: color.bosque,
        tabBarInactiveTintColor: color.tenue,
        tabBarStyle: { height: ALTO_BARRA + bottom, paddingTop: 12, backgroundColor: color.hielo, borderTopWidth: 0, elevation: 0 },
        tabBarItemStyle: { gap: 4 },
        tabBarLabel: Etiqueta,
        sceneStyle: { backgroundColor: color.fondo },
      }}>
      <Tabs.Screen name="index" options={{ title: pestanas.inicio, tabBarIcon: icono('home', 'home-outline') }} />
      <Tabs.Screen name="fauna" options={{ title: fauna.corto, tabBarIcon: icono('paw', 'paw-outline') }} />
      <Tabs.Screen name="camara" options={{ title: pestanas.camara, tabBarIcon: icono('camera', 'camera-outline') }} />
      <Tabs.Screen name="mapa" options={{ title: pestanas.mapa, tabBarIcon: icono('map', 'map-outline') }} />
      <Tabs.Screen name="reserva" options={{ title: pestanas.reserva, tabBarIcon: icono('leaf', 'leaf-outline') }} />
    </Tabs>
  );
}

const e = StyleSheet.create({
  icono: { width: 56, height: 32, alignItems: 'center', justifyContent: 'center' },
  pildora: { ...StyleSheet.absoluteFill, borderRadius: 16, backgroundColor: color.cielo },
  etiqueta: { fontSize: 12, lineHeight: 16, fontWeight: '500', color: color.tenue },
  elegida: { fontWeight: '700', color: color.bosque },
});
