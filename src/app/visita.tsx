import { router } from 'expo-router';
import { ScrollView } from 'react-native';

import { OpcionesVisita } from '../visita/Pregunta';
import { useVisita } from '../visita/VisitaContexto';

export default function PantallaVisita() {
  const { tipo, elegirTipo } = useVisita();
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <OpcionesVisita actual={tipo} onElegir={(x) => { if (x !== tipo) elegirTipo(x); if (router.canGoBack()) router.back(); else router.replace('/'); }} />
    </ScrollView>
  );
}
