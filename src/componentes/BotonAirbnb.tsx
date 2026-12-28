import { useState } from 'react';
import { Linking, View } from 'react-native';

import { useTextos } from '../idioma/IdiomaContexto';
import { AIRBNB } from '../lib/config';
import { Aviso, Boton } from './ui';

export function BotonAirbnb({ tipo }: { tipo?: 'normal' | 'contorno' }) {
  const { airbnb: t } = useTextos();
  const [aviso, setAviso] = useState(false);
  return (
    <View style={{ gap: 10 }}>
      <Boton tipo={tipo} icono="bed-outline" texto={t.boton} onPress={() => (AIRBNB ? Linking.openURL(AIRBNB) : setAviso(true))} />
      {aviso ? <Aviso icono="time-outline" texto={t.pronto} /> : null}
    </View>
  );
}
