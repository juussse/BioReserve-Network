import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { FOTOS } from '../contenido/fotos';
import { color } from '../lib/tema';
import type { Especie } from './catalogo';

/** Foto de la especie, o un ícono si la reserva aún no la tiene. */
export function FotoEspecie({ especie, uri, style }: { especie?: Especie; /** Foto tomada por la persona. */ uri?: string; style: StyleProp<ViewStyle> }) {
  const foto = uri ? { uri } : especie?.foto ? FOTOS[especie.foto] : null;
  return (
    // La foto es decorativa para el lector de pantalla (el nombre va junto). Se oculta en la vista,
    // no con accessible={false} en la imagen: en Android eso impedía que se dibujara.
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: color.salvia }, style]}>
      {foto
        ? <Image source={foto} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={uri ? undefined : especie?.encuadre} />
        : <Ionicons name={especie ? 'camera-outline' : 'help'} size={34} color={color.hoja} />}
    </View>
  );
}
