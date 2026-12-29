import Ionicons from '@expo/vector-icons/Ionicons';
import { type StyleProp, StyleSheet, Text, type ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { letra } from '../lib/tema';

/** Etiqueta que recuerda que la posición es simulada. */
export function AvisoPrueba({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeIn.duration(220)} style={[e.caja, style]} accessibilityRole="text" accessibilityLabel="Modo prueba: tu posición está simulada en la reserva">
      <Ionicons name="flask-outline" size={15} color="#3D2A00" />
      <Text style={e.texto}>Modo prueba</Text>
    </Animated.View>
  );
}

const e = StyleSheet.create({
  caja: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#FFDFA0', boxShadow: '0px 1px 4px rgba(0,0,0,0.2)' },
  texto: { fontSize: 13, fontFamily: letra.medio, color: '#3D2A00' },
});


