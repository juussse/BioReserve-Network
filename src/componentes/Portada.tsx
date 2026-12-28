import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageContentPosition } from 'expo-image';
import { router } from 'expo-router';
import { useId } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { FOTOS } from '../contenido/fotos';
import { useTextos } from '../idioma/IdiomaContexto';
import { color } from '../lib/tema';

/** Degradado vertical de transparente a `tono`. */
export function Degradado({ tono, fuerza = 1, desde = 0 }: { tono: string; fuerza?: number; desde?: number }) {
  const id = `d${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={desde} stopColor={tono} stopOpacity={0} />
          <Stop offset={1} stopColor={tono} stopOpacity={fuerza} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Ícono blanco con sombra suave, sin recuadro: se lee sobre fotos claras y oscuras. */
export function BotonFlotante({ icono, etiqueta, onPress, lado = 'izquierda', oscuro }: { icono: 'chevron-back' | 'globe-outline' | 'close'; etiqueta: string; onPress: () => void; lado?: 'izquierda' | 'derecha'; /** Sobre fondo claro, sin foto. */ oscuro?: boolean }) {
  const { top } = useSafeAreaInsets();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} hitSlop={8}
      style={({ pressed }) => [e.flotante, { top: top + 6 }, lado === 'izquierda' ? { left: 8 } : { right: 8 }, pressed && { opacity: 0.6 }]}>
      <Ionicons name={icono} size={icono === 'chevron-back' ? 30 : 26} color={oscuro ? color.tinta : '#FFFFFF'} style={oscuro ? undefined : e.sombra} />
    </Pressable>
  );
}

export function BotonVolver({ oscuro }: { oscuro?: boolean }) {
  const t = useTextos();
  return <BotonFlotante icono="chevron-back" etiqueta={t.volver} onPress={volver} oscuro={oscuro} />;
}

/** Foto que se desvanece en el fondo de la pantalla. El título va justo debajo, un poco encimado. */
export function FotoSuave({ foto, alto, encuadre }: { foto: keyof typeof FOTOS; alto: number; encuadre?: ImageContentPosition }) {
  const t = useTextos();
  return (
    <View style={{ height: alto, marginBottom: -34 }}>
      <Image source={FOTOS[foto]} accessibilityLabel={t.fotos[foto]} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={encuadre} />
      <View style={[StyleSheet.absoluteFill, { top: alto - 110 }]}><Degradado tono={color.fondo} /></View>
    </View>
  );
}

const e = StyleSheet.create({
  flotante: { position: 'absolute', width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  sombra: { textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
});
