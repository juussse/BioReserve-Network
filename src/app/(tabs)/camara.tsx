import Ionicons from '@expo/vector-icons/Ionicons';
import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMensajes } from '../../componentes/Mensajes';
import { Boton, Filtros } from '../../componentes/ui';
import { useAvistamientos } from '../../especies/AvistamientosContexto';
import { buscarEspecie, ESPECIES, type IdEspecie } from '../../especies/catalogo';
import { FotoEspecie } from '../../especies/FotoEspecie';
import { useTextos } from '../../idioma/IdiomaContexto';
import { leerCabana } from '../../lib/qr';
import { color, letra, radio } from '../../lib/tema';

type Modo = 'especies' | 'qr';

export default function Camara() {
  const t = useTextos();
  const { top } = useSafeAreaInsets();
  const pedido = useLocalSearchParams<{ modo?: string; especie?: string }>();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [visible, setVisible] = useState(false);
  const [modo, setModo] = useState<Modo>('especies');
  const [sugerida, setSugerida] = useState<IdEspecie | null>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState('');
  const [ocupada, setOcupada] = useState(false);
  const { mostrar: avisar } = useMensajes();
  const camara = useRef<CameraView>(null);
  const leido = useRef(false);

  // La cámara solo se enciende con la pestaña abierta.
  useFocusEffect(useCallback(() => {
    leido.current = false;
    setVisible(true);
    return () => { setVisible(false); setMensaje(''); };
  }, []));

  // Otras pantallas piden un modo, o la especie que se quiere fotografiar.
  useFocusEffect(useCallback(() => {
    if (!pedido.modo) return;
    setModo(pedido.modo === 'qr' ? 'qr' : 'especies');
    setSugerida(buscarEspecie(pedido.especie)?.id ?? null);
    setFoto(null);
    router.setParams({ modo: undefined, especie: undefined });
  }, [pedido.modo, pedido.especie]));

  if (!permiso) return <View style={e.pagina} />;
  if (!permiso.granted) {
    return (
      <ScrollView contentContainerStyle={e.permiso}>
        <Text style={e.titulo} accessibilityRole="header">{t.camara.titulo}</Text>
        <Text style={e.texto}>{t.camara.texto}</Text>
        {permiso.canAskAgain
          ? <Boton icono="camera" texto={t.camara.permitir} onPress={pedirPermiso} />
          : <Boton icono="settings-outline" texto={t.camara.ajustes} onPress={() => Linking.openSettings()} />}
      </ScrollView>
    );
  }

  const alLeer = ({ data }: BarcodeScanningResult) => {
    if (leido.current) return;
    const cabana = leerCabana(data);
    if (cabana === null) return setMensaje(t.camara.otroQr);
    leido.current = true;
    setMensaje('');
    router.push({ pathname: '/cabana/[numero]', params: { numero: String(cabana) } });
  };

  const tomar = async () => {
    if (ocupada) return;
    setOcupada(true);
    setMensaje('');
    try {
      const r = await camara.current?.takePictureAsync({ quality: 0.7 });
      if (r) setFoto(r.uri);
    } catch {
      avisar(t.camara.fallaFoto);
    } finally {
      setOcupada(false);
    }
  };

  if (foto) return <Resultado foto={foto} sugerida={sugerida} onOtra={() => { leido.current = false; setSugerida(null); setFoto(null); }} />;

  return (
    <View style={e.pagina}>
      <View style={e.visor}>
        {visible ? (
          <CameraView ref={camara} style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={modo === 'qr' ? alLeer : undefined} onMountError={() => setMensaje(t.camara.fallaCamara)} />
        ) : null}
        <View style={[e.marco, { top: top + 28 }]} pointerEvents="none">
          <View style={[e.esquina, { left: 0, top: 0, borderLeftWidth: 3, borderTopWidth: 3 }]} />
          <View style={[e.esquina, { right: 0, top: 0, borderRightWidth: 3, borderTopWidth: 3 }]} />
          <View style={[e.esquina, { left: 0, bottom: 0, borderLeftWidth: 3, borderBottomWidth: 3 }]} />
          <View style={[e.esquina, { right: 0, bottom: 0, borderRightWidth: 3, borderBottomWidth: 3 }]} />
        </View>
      </View>
      <View style={e.panel}>
        <Text style={[e.texto, { textAlign: 'center' }]} accessibilityLiveRegion="polite">{mensaje || (modo === 'qr' ? t.camara.ayudaQr : t.camara.ayudaEspecies)}</Text>
        {modo === 'especies' ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t.camara.tomar} disabled={ocupada} onPress={tomar} style={({ pressed }) => [e.disparador, (pressed || ocupada) && { opacity: 0.6 }]}>
            <View style={e.centro} />
          </Pressable>
        ) : <View style={{ height: 74 }} />}
        <View style={{ alignSelf: 'stretch' }}>
          <Filtros partes opciones={[['especies', t.fauna.especies], ['qr', t.camara.qr]]} valor={modo} onCambio={(m) => { setMensaje(''); setModo(m); }} />
        </View>
      </View>
    </View>
  );
}

/** Mientras no haya modelo (src/especies/identificador.ts), la persona elige la especie. */
function Resultado({ foto, sugerida, onOtra }: { foto: string; sugerida: IdEspecie | null; onOtra: () => void }) {
  const t = useTextos();
  const { registrar } = useAvistamientos();
  const [elegida, setElegida] = useState<IdEspecie | null>(sugerida);
  const [estado, setEstado] = useState<'eligiendo' | 'guardando' | 'guardado'>('eligiendo');
  const { mostrar } = useMensajes();

  const guardar = async () => {
    if (estado === 'guardando') return;
    setEstado('guardando');
    try {
      await registrar(elegida, foto);
      setEstado('guardado');
    } catch {
      setEstado('eligiendo');
      mostrar(t.fauna.falla);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <Image source={{ uri: foto }} accessibilityLabel={t.camara.foto} style={e.foto} contentFit="cover" />
      <View style={e.resultado}>
        {estado === 'guardado' ? (
          <Animated.View entering={FadeIn.duration(220)} style={{ gap: 14 }}>
            <Text style={e.titulo} accessibilityLiveRegion="polite">{t.fauna.guardado}</Text>
            <Boton icono="book-outline" texto={t.camara.verCuaderno} onPress={() => { onOtra(); router.navigate({ pathname: '/fauna', params: { vista: 'cuaderno' } }); }} />
            <Boton tipo="contorno" texto={t.camara.otra} onPress={onOtra} />
          </Animated.View>
        ) : (
          <>
            <Text style={e.titulo} accessibilityRole="header">{t.camara.queViste}</Text>
            <Text style={e.nota}>{t.camara.pronto}</Text>
            <View accessibilityRole="radiogroup" style={e.lista}>
              {[...ESPECIES.map((x) => x.id), null].map((id, i) => {
                const activa = id === elegida;
                return (
                  <Pressable key={id ?? 'nose'} accessibilityRole="radio" accessibilityState={{ checked: activa }} onPress={() => setElegida(id)} style={[e.opcion, i > 0 && e.linea, activa && { backgroundColor: color.salvia }]}>
                    <FotoEspecie especie={buscarEspecie(id)} style={{ width: 52, height: 52 }} />
                    <Text style={[e.opcionTexto, activa && { fontWeight: '700' }]}>{id ? t.especies[id].nombre : t.camara.noSe}</Text>
                    {activa ? <Ionicons name="checkmark-circle" size={24} color={color.hoja} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <Boton icono="checkmark" texto={t.camara.guardar} onPress={guardar} />
            <Boton tipo="contorno" texto={t.camara.otra} onPress={onOtra} />
            <Text style={e.nota}>{t.camara.cuidado}</Text>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: color.fondo },
  visor: { flex: 1, overflow: 'hidden', backgroundColor: '#0B0F0D' },
  marco: { position: 'absolute', left: 28, right: 28, bottom: 28 },
  esquina: { position: 'absolute', width: 36, height: 36, borderColor: '#FFFFFF' },
  panel: { padding: 20, gap: 16, alignItems: 'center' },
  permiso: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  titulo: { fontSize: 27, lineHeight: 33, fontFamily: letra.titulo, color: color.bosque },
  texto: { fontSize: 17, lineHeight: 25, color: color.tinta },
  nota: { fontSize: 15, lineHeight: 22, color: color.tenue },
  disparador: { width: 70, height: 70, borderRadius: 35, borderWidth: 4, borderColor: color.cielo, alignItems: 'center', justifyContent: 'center', backgroundColor: color.papel },
  centro: { width: 52, height: 52, borderRadius: 26, backgroundColor: color.hoja },
  foto: { width: '100%', aspectRatio: 1 },
  resultado: { padding: 20, gap: 14 },
  lista: { backgroundColor: color.hielo, borderRadius: radio },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 68, paddingHorizontal: 12, paddingVertical: 8 },
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  opcionTexto: { flex: 1, fontSize: 17, lineHeight: 23, color: color.tinta },
});
