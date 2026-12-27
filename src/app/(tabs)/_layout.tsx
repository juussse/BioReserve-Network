import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../../componentes/ui';
import { color } from '../../lib/tema';

const icono = (activo: Icono, inactivo: Icono) =>
  function IconoPestana({ focused }: { focused: boolean }) {
    return <Ionicons name={focused ? activo : inactivo} size={24} color={focused ? color.bosque : color.tenue} />;
  };

export default function Pestanas() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: color.bosque,
        tabBarInactiveTintColor: color.tenue,
        tabBarStyle: { height: 60 + bottom, paddingTop: 4, backgroundColor: color.papel, borderTopColor: color.linea },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle: { backgroundColor: color.papel },
        headerTintColor: color.bosque,
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: color.fondo },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio', headerShown: false, tabBarIcon: icono('home', 'home-outline') }} />
      <Tabs.Screen name="blog" options={{ title: 'Blog', tabBarIcon: icono('newspaper', 'newspaper-outline') }} />
      <Tabs.Screen name="mapa" options={{ title: 'Mapa', tabBarIcon: icono('map', 'map-outline') }} />
      <Tabs.Screen name="reserva" options={{ title: 'La reserva', tabBarIcon: icono('leaf', 'leaf-outline') }} />
    </Tabs>
  );
}
