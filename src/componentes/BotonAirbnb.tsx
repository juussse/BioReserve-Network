import { Linking } from 'react-native';

import { useTextos } from '../idioma/IdiomaContexto';
import { AIRBNB } from '../lib/config';
import { useMensajes } from './Mensajes';
import { Boton } from './ui';

export function BotonAirbnb({ tipo }: { tipo?: 'normal' | 'tonal' | 'contorno' | 'claro' }) {
  const { airbnb: t } = useTextos();
  const { mostrar } = useMensajes();
  return <Boton tipo={tipo} icono="bed-outline" texto={t.boton} onPress={() => (AIRBNB ? Linking.openURL(AIRBNB) : mostrar(t.pronto))} />;
}
