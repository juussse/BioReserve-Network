import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { type StyleProp, View, type ViewStyle } from 'react-native';

import { FOTOS } from '../contenido/fotos';
import { color } from '../lib/tema';
import type { Especie } from './catalogo';

/** Foto de la especie, o un ícono si la reserva aún no la tiene. */
export function FotoEspecie({ especie, uri, style }: { especie?: Especie; /** Foto tomada por la persona. */ uri?: string; style: StyleProp<ViewStyle> }) {
  const foto = uri ? { uri } : especie?.foto ? FOTOS[especie.foto] : null;
  return (
    <View style={[{ overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: color.salvia }, style]}>
      {foto
        ? <Image source={foto} style={{ width: '100%', height: '100%' }} contentFit="cover" contentPosition={uri ? undefined : especie?.encuadre} accessible={false} />
        : <Ionicons name={especie ? 'camera-outline' : 'help'} size={34} color={color.hoja} />}
    </View>
  );
}
