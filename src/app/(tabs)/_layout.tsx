import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Icono } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color } from '../../lib/tema';

const icono = (activo: Icono, inactivo: Icono) =>
  function IconoPestana({ focused }: { focused: boolean }) {
    return <Ionicons name={focused ? activo : inactivo} size={23} color={focused ? color.hoja : color.tenue} />;
  };

export default function Pestanas() {
  const { bottom } = useSafeAreaInsets();
  const { pestanas, fauna } = useTextos();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarActiveTintColor: color.hoja,
        tabBarInactiveTintColor: color.tenue,
        tabBarStyle: { height: 54 + bottom, paddingTop: 4, backgroundColor: 'rgba(255,255,255,0.97)', borderTopColor: color.linea, borderTopWidth: 0.5 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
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
