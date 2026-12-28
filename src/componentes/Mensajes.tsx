import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Mensaje = { id: number; texto: string; accion?: { texto: string; onPress: () => void } };
type Valor = { mostrar: (texto: string, accion?: Mensaje['accion']) => void };
const Contexto = createContext<Valor | null>(null);

/** Avisos breves que suben desde abajo y se van solos, como en Android e iOS. */
export function MensajesProvider({ children }: PropsWithChildren) {
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { bottom } = useSafeAreaInsets();

  const mostrar = useCallback((texto: string, accion?: Mensaje['accion']) => {
    clearTimeout(reloj.current);
    setMensaje({ id: Date.now(), texto, accion });
    AccessibilityInfo.announceForAccessibility(texto);
    reloj.current = setTimeout(() => setMensaje(null), accion ? 5000 : 3200);
  }, []);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const valor = useMemo(() => ({ mostrar }), [mostrar]);
  return (
    <Contexto.Provider value={valor}>
      {children}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end', paddingBottom: bottom + 76, paddingHorizontal: 16 }]}>
        {mensaje ? (
          <Animated.View key={mensaje.id} entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(180)} style={e.caja}>
            <Text style={e.texto}>{mensaje.texto}</Text>
            {mensaje.accion ? (
              <Pressable accessibilityRole="button" hitSlop={12} onPress={() => { mensaje.accion?.onPress(); setMensaje(null); }}>
                <Text style={e.accion}>{mensaje.accion.texto}</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </Contexto.Provider>
  );
}

export function useMensajes(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useMensajes necesita MensajesProvider');
  return v;
}

const e = StyleSheet.create({
  caja: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, backgroundColor: 'rgba(24,28,26,0.94)', boxShadow: '0px 6px 18px rgba(0,0,0,0.22)' },
  texto: { flex: 1, fontSize: 15, lineHeight: 20, color: '#FFFFFF' },
  accion: { fontSize: 15, fontWeight: '700', color: '#8DD8F8' },
});
