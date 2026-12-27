import { StyleSheet, Text, View } from 'react-native';

import { MapaZoom } from '../../componentes/MapaZoom';
import { color } from '../../lib/tema';

export default function Mapa() {
  return (
    <View style={{ flex: 1 }}>
      <Text style={e.nota}>Mapa ilustrado, sin escala. Todavía no muestra tu ubicación.</Text>
      <MapaZoom />
    </View>
  );
}

const e = StyleSheet.create({
  nota: { paddingHorizontal: 16, paddingBottom: 12, fontSize: 14, lineHeight: 20, color: color.tenue, backgroundColor: color.papel },
});
