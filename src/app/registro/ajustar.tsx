import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton, Filtros } from '../../componentes/ui';
import { color, letra, radio, sombra } from '../../lib/tema';
import { cambiarAjuste, textoAjuste, useAjusteMapa } from '../../mapa/ajusteMapa';
import { type MandoMapa, MapaReserva } from '../../mapa/MapaReserva';
import { PUBLICADOS } from '../../mapa/publicados';
import { SENDEROS } from '../../mapa/senderosPublicados';
import { useUbicacion } from '../../mapa/useUbicacion';
import { useRegistro } from '../../registro/RegistroContexto';

type Paso = 'fino' | 'normal';
const METROS: Record<Paso, number> = { fino: 0.25, normal: 1 };

/**
 * Mover el dibujo del mapa en la reserva: con las flechas se corre la imagen del mapa (no los puntos
 * ni los senderos) hasta que los caminos dibujados coinciden con los grabados. Se guarda al momento.
 */
export default function AjustarMapa() {
  const { bottom } = useSafeAreaInsets();
  const { ubicacion } = useUbicacion();
  const { lugares, senderos } = useRegistro();
  const ajuste = useAjusteMapa();
  const [paso, setPaso] = useState<Paso>('fino');
  const mapa = useRef<MandoMapa>(null);
  const todos = useMemo(() => [...PUBLICADOS, ...lugares], [lugares]);
  const trazos = useMemo(() => [...SENDEROS.map((x) => ({ id: x.id, puntos: x.puntos, publicado: true })), ...senderos], [senderos]);

  // Se abre cerca, sobre la persona (o las cabañas), para ver bien los caminos.
  // (espera un momento a que el mapa tenga su tamaño; con la primera lectura del GPS se centra en la persona)
  const centrado = useRef<'nada' | 'cabanas' | 'persona'>('nada');
  const hayGps = !!ubicacion;
  const punto = ubicacion?.punto;
  useEffect(() => {
    const meta = hayGps ? 'persona' : 'cabanas';
    if (centrado.current === 'persona' || centrado.current === meta) return;
    const id = setTimeout(() => { centrado.current = meta; mapa.current?.centrar(punto ?? [-97.51015, 15.96695], 8); }, 350);
    return () => clearTimeout(id);
  }, [hayGps, punto]);

  const mover = (este: number, norte: number) => {
    Haptics.selectionAsync().catch(() => {});
    cambiarAjuste({ este: ajuste.este + este * METROS[paso], norte: ajuste.norte + norte * METROS[paso] });
  };

  return (
    <View style={{ flex: 1 }}>
      <MapaReserva mando={mapa} lugares={todos} ubicacion={ubicacion} elegido={null} arriba={16} trazos={trazos} />
      <View style={[e.panel, { paddingBottom: 16 + bottom }]}>
        <Text style={e.titulo}>Mover el dibujo del mapa</Text>
        <Text style={e.detalle}>Usa las flechas hasta que los caminos del dibujo queden bajo los senderos punteados. Los puntos y senderos no se mueven.</Text>
        <View style={e.fila}>
          <View style={e.cruz} accessibilityRole="adjustable" accessibilityLabel={textoAjuste(ajuste)}>
            <Flecha icono="chevron-up" etiqueta="Mover al norte" onPress={() => mover(0, 1)} style={{ top: 0, left: 52 }} />
            <Flecha icono="chevron-back" etiqueta="Mover al oeste" onPress={() => mover(-1, 0)} style={{ top: 52, left: 0 }} />
            <Flecha icono="chevron-forward" etiqueta="Mover al este" onPress={() => mover(1, 0)} style={{ top: 52, left: 104 }} />
            <Flecha icono="chevron-down" etiqueta="Mover al sur" onPress={() => mover(0, -1)} style={{ top: 104, left: 52 }} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            <Text style={e.valor}>{textoAjuste(ajuste)}</Text>
            <Filtros partes opciones={[['fino', '25 cm'], ['normal', '1 m']]} valor={paso} onCambio={setPaso} />
            <Boton tipo="contorno" icono="refresh" texto="Regresar a como estaba" onPress={() => cambiarAjuste({ este: 0, norte: 0 })} />
          </View>
        </View>
        <Boton icono="checkmark" texto="Listo" onPress={() => (router.canGoBack() ? router.back() : router.replace('/registro'))} />
      </View>
    </View>
  );
}

function Flecha({ icono, etiqueta, onPress, style }: { icono: 'chevron-up' | 'chevron-down' | 'chevron-back' | 'chevron-forward'; etiqueta: string; onPress: () => void; style: object }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} hitSlop={4}
      style={({ pressed }) => [e.flecha, style, pressed && { backgroundColor: color.salvia, transform: [{ scale: 0.94 }] }]}>
      <Ionicons name={icono} size={26} color={color.hoja} />
    </Pressable>
  );
}

const e = StyleSheet.create({
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: color.fondo, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12, ...sombra },
  titulo: { fontFamily: letra.titulo, fontSize: 18, color: color.bosque },
  detalle: { fontSize: 14, lineHeight: 20, color: color.tenue },
  fila: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  cruz: { width: 152, height: 152 },
  flecha: { position: 'absolute', width: 48, height: 48, borderRadius: radio, backgroundColor: color.hielo, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.linea },
  valor: { fontFamily: letra.medio, fontSize: 15, color: color.bosque },
});
