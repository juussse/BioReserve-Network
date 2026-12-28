import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra } from '../../lib/tema';

const icono = (activo: Icono, inactivo: Icono) =>
  function IconoPestana({ focused }: { focused: boolean }) {
    return <Ionicons name={focused ? activo : inactivo} size={24} color={focused ? color.hoja : color.tenue} />;
  };

export default function Pestanas() {
  const { bottom } = useSafeAreaInsets();
  const { pestanas } = useTextos();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: color.hoja,
        tabBarInactiveTintColor: color.tenue,
        tabBarStyle: { height: 60 + bottom, paddingTop: 4, backgroundColor: color.papel, borderTopColor: color.linea },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle: { backgroundColor: color.papel },
        headerTintColor: color.bosque,
        headerTitleStyle: { fontFamily: letra.titulo },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: color.fondo },
      }}>
      <Tabs.Screen name="index" options={{ title: pestanas.inicio, headerShown: false, tabBarIcon: icono('home', 'home-outline') }} />
      <Tabs.Screen name="blog" options={{ title: pestanas.blog, headerShown: false, tabBarIcon: icono('newspaper', 'newspaper-outline') }} />
      <Tabs.Screen name="camara" options={{ title: pestanas.camara, headerShown: false, tabBarIcon: icono('camera', 'camera-outline') }} />
      <Tabs.Screen name="mapa" options={{ title: pestanas.mapa, headerShown: false, tabBarIcon: icono('map', 'map-outline') }} />
      <Tabs.Screen name="reserva" options={{ title: pestanas.reserva, tabBarIcon: icono('leaf', 'leaf-outline') }} />
      {/* Se abre desde Inicio, el mapa o La reserva; no ocupa lugar en la barra. */}
      <Tabs.Screen name="fauna" options={{ href: null, headerShown: false }} />
    </Tabs>
  );
}
