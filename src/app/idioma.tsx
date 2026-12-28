import { ScrollView } from 'react-native';

import { useIdioma } from '../idioma/IdiomaContexto';
import { ListaIdiomas } from '../idioma/Selector';

export default function PantallaIdioma() {
  const { elegir } = useIdioma();
  return <ScrollView contentContainerStyle={{ padding: 16 }}><ListaIdiomas onElegir={elegir} /></ScrollView>;
}
