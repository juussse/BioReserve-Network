import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { color } from '../lib/tema';

const PROPORCION = 1660 / 2200;
const MAXIMO = 6;

function limitar(v: number, tope: number) {
  'worklet';
  return Math.min(tope, Math.max(-tope, v));
}

export function MapaZoom() {
  const [marco, setMarco] = useState({ ancho: 0, alto: 0 });
  const escala = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const ancho = Math.min(marco.ancho, marco.alto * PROPORCION);
  const alto = ancho / PROPORCION;

  const encuadrar = (k: number) => {
    'worklet';
    x.set(limitar(x.get(), Math.max(0, (ancho * k - marco.ancho) / 2)));
    y.set(limitar(y.get(), Math.max(0, (alto * k - marco.alto) / 2)));
  };

  const pellizco = usePinchGesture({
    onUpdate: (ev) => {
      'worklet';
      const k = Math.min(MAXIMO, Math.max(1, escala.get() * ev.scaleChange));
      x.set(x.get() * (k / escala.get()));
      y.set(y.get() * (k / escala.get()));
      escala.set(k);
      encuadrar(k);
    },
  });
  const arrastre = usePanGesture({
    onUpdate: (ev) => {
      'worklet';
      x.set(x.get() + ev.changeX);
      y.set(y.get() + ev.changeY);
      encuadrar(escala.get());
    },
  });
  const gesto = useSimultaneousGestures(pellizco, arrastre);

  const estilo = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: escala.get() }],
  }));

  const acercar = (factor: number) => {
    const k = Math.min(MAXIMO, Math.max(1, escala.get() * factor));
    const r = k / escala.get();
    x.set(withTiming(limitar(x.get() * r, Math.max(0, (ancho * k - marco.ancho) / 2))));
    y.set(withTiming(limitar(y.get() * r, Math.max(0, (alto * k - marco.alto) / 2))));
    escala.set(withTiming(k));
  };

  return (
    <View style={e.marco} onLayout={(ev) => setMarco({ ancho: ev.nativeEvent.layout.width, alto: ev.nativeEvent.layout.height })}>
      <GestureDetector gesture={gesto}>
        <Animated.View style={[{ width: ancho, height: alto }, estilo]}>
          <Image source={require('../../assets/mapa.jpg')} style={StyleSheet.absoluteFill} contentFit="fill" accessibilityLabel="Mapa ilustrado de la reserva, con caminos, vegetación, playa y mar" />
        </Animated.View>
      </GestureDetector>
      <View style={e.controles}>
        <Pressable accessibilityRole="button" accessibilityLabel="Acercar" style={e.control} onPress={() => acercar(1.6)}>
          <Ionicons name="add" size={26} color={color.bosque} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Alejar" style={e.control} onPress={() => acercar(1 / 1.6)}>
          <Ionicons name="remove" size={26} color={color.bosque} />
        </Pressable>
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  marco: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: color.salvia },
  controles: { position: 'absolute', right: 16, bottom: 16, gap: 10 },
  control: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.papel, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.linea },
});
