import { Image } from 'expo-image';
import { useState } from 'react';
import type { ImageStyle, StyleProp } from 'react-native';

type Props = { url?: string; style: StyleProp<ImageStyle>; ajuste: 'cover' | 'contain'; /** Muestra el logo si no hay foto. */ respaldo?: boolean };

/** Foto de una entrada, leída de la copia en el teléfono. Si no se puede mostrar, no deja un hueco. */
export function FotoBlog({ url, style, ajuste, respaldo }: Props) {
  const [falla, setFalla] = useState<string>();
  if (url && falla !== url) {
    return <Image source={{ uri: url }} cachePolicy="disk" style={style} contentFit={ajuste} transition={150} onError={() => setFalla(url)} />;
  }
  return respaldo ? <Image source={require('../../assets/logo.png')} style={[style, { backgroundColor: 'transparent' }]} contentFit="contain" /> : null;
}
