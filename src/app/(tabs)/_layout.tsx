import Ionicons from '@expo/vector-icons/Ionicons';
import { type BottomTabBarButtonProps, Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra } from '../../lib/tema';

/** Alto de la barra inferior sin el margen del sistema. Los avisos se colocan encima. */
export const ALTO_BARRA = 80;
const SUAVE = { duration: 260, easing: Easing.out(Easing.cubic) };

/** 0 → 1 al elegir la pestaña, con transición (o de golpe con Reducir movimiento). */
function useAvance(focused: boolean) {
  const quieto = useReducedMotion();
  const v = useSharedValue(focused ? 1 : 0);
  useEffect(() => { v.set(quieto ? (focused ? 1 : 0) : withTiming(focused ? 1 : 0, SUAVE)); }, [focused, quieto, v]);
  return v;
}

/**
 * Ícono con la píldora de Material 3 detrás: crece a lo ancho al elegir la pestaña y el ícono
 * pasa de delineado a relleno con un fundido.
 */
function Pildora({ activo, inactivo, focused }: { activo: Icono; inactivo: Icono; focused: boolean }) {
  const v = useAvance(focused);
  const fondo = useAnimatedStyle(() => ({ opacity: v.get(), transform: [{ scaleX: 0.3 + 0.7 * v.get() }] }));
  const lleno = useAnimatedStyle(() => ({ opacity: v.get() }));
  const vacio = useAnimatedStyle(() => ({ opacity: 1 - v.get() }));
  return (
    <View style={e.icono}>
      <Animated.View style={[e.pildora, fondo]} />
      <Animated.View style={[e.capa, vacio]}><Ionicons name={inactivo} size={22} color={color.tenue} /></Animated.View>
      <Animated.View style={[e.capa, lleno]}><Ionicons name={activo} size={22} color={color.bosque} /></Animated.View>
    </View>
  );
}

// Componentes fijos (no creados en cada render): si cambian de identidad, se vuelven a montar y
// la píldora aparece de golpe en vez de crecer.
const IconoInicio = ({ focused }: { focused: boolean }) => <Pildora activo="home" inactivo="home-outline" focused={focused} />;
const IconoFauna = ({ focused }: { focused: boolean }) => <Pildora activo="paw" inactivo="paw-outline" focused={focused} />;
const IconoCamara = ({ focused }: { focused: boolean }) => <Pildora activo="camera" inactivo="camera-outline" focused={focused} />;
const IconoMapa = ({ focused }: { focused: boolean }) => <Pildora activo="map" inactivo="map-outline" focused={focused} />;
const IconoReserva = ({ focused }: { focused: boolean }) => <Pildora activo="leaf" inactivo="leaf-outline" focused={focused} />;

function Etiqueta({ focused, children }: { focused: boolean; children: string }) {
  const v = useAvance(focused);
  const estilo = useAnimatedStyle(() => ({ color: interpolateColor(v.get(), [0, 1], [color.tenue, color.bosque]) }));
  return <Animated.Text numberOfLines={1} style={[e.etiqueta, estilo]}>{children}</Animated.Text>;
}

/** Sin la onda de Android, que se salía de la barra: la respuesta al toque es la píldora. */
function BotonPestana({ children, style, onPress, onLongPress, accessibilityState, accessibilityLabel, testID }: BottomTabBarButtonProps) {
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} accessibilityRole="tab" accessibilityState={accessibilityState} accessibilityLabel={accessibilityLabel} testID={testID}
      style={({ pressed }) => [style, { opacity: pressed ? 0.7 : 1 }]}>
      {children}
    </Pressable>
  );
}

export default function Pestanas() {
  const { bottom } = useSafeAreaInsets();
  const { pestanas, fauna } = useTextos();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarActiveTintColor: color.bosque,
        tabBarInactiveTintColor: color.tenue,
        tabBarStyle: { height: ALTO_BARRA + bottom, paddingTop: 12, backgroundColor: color.hielo, borderTopWidth: 0, elevation: 0 },
        tabBarItemStyle: { gap: 4 },
        tabBarLabel: Etiqueta,
        tabBarButton: BotonPestana,
        sceneStyle: { backgroundColor: color.fondo },
      }}>
      <Tabs.Screen name="index" options={{ title: pestanas.inicio, tabBarIcon: IconoInicio }} />
      <Tabs.Screen name="fauna" options={{ title: fauna.corto, tabBarIcon: IconoFauna }} />
      <Tabs.Screen name="camara" options={{ title: pestanas.camara, tabBarIcon: IconoCamara }} />
      <Tabs.Screen name="mapa" options={{ title: pestanas.mapa, tabBarIcon: IconoMapa }} />
      <Tabs.Screen name="reserva" options={{ title: pestanas.reserva, tabBarIcon: IconoReserva }} />
    </Tabs>
  );
}

const e = StyleSheet.create({
  icono: { width: 56, height: 32, alignItems: 'center', justifyContent: 'center' },
  capa: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  pildora: { ...StyleSheet.absoluteFill, borderRadius: 16, backgroundColor: color.cielo },
  etiqueta: { fontSize: 12, lineHeight: 16, fontFamily: letra.medio },
});
