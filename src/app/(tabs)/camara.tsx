import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Aviso, Boton } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { leerCabana } from '../../lib/qr';
import { color, radio } from '../../lib/tema';
import { useVisita } from '../../visita/VisitaContexto';

export default function Camara() {
  const t = useTextos();
  const { tipo, cabana: miCabana } = useVisita();
  const sinCabana = tipo === 'huesped' && miCabana === null;
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [visible, setVisible] = useState(false);
  const [foto, setFoto] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState('');
  const [ocupada, setOcupada] = useState(false);
  const camara = useRef<CameraView>(null);
  const leido = useRef(false);

  // La cámara solo se enciende con la pestaña abierta.
  useFocusEffect(useCallback(() => {
    leido.current = false;
    setVisible(true);
    return () => { setVisible(false); setMensaje(''); };
  }, []));

  if (!permiso) return <View style={e.negro} />;
  if (!permiso.granted) {
    return (
      <ScrollView contentContainerStyle={e.permiso}>
        <Text style={e.titulo} accessibilityRole="header">{t.camara.titulo}</Text>
        <Text style={e.texto}>{t.camara.texto}</Text>
        {permiso.canAskAgain
          ? <Boton icono="camera" texto={t.camara.permitir} onPress={pedirPermiso} />
          : <Boton icono="settings-outline" texto={t.camara.ajustes} onPress={() => Linking.openSettings()} />}
        {sinCabana ? <Despues texto={t.visita.despues} /> : null}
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
      const r = await camara.current?.takePictureAsync({ quality: 0.8 });
      if (r) setFoto(r.uri);
    } catch {
      setMensaje(t.camara.fallaFoto);
    } finally {
      setOcupada(false);
    }
  };

  if (foto) {
    return (
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Image source={{ uri: foto }} accessibilityLabel={t.camara.foto} style={e.foto} contentFit="cover" />
        <View style={e.resultado}>
          <Text style={e.titulo} accessibilityRole="header">{t.camara.sinModelo}</Text>
          <Text style={e.texto}>{t.camara.sinModeloTexto}</Text>
          <Aviso icono="warning-outline" texto={t.camara.cuidado} />
          <Boton icono="camera" texto={t.camara.otra} onPress={() => { leido.current = false; setFoto(null); }} />
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={e.negro}>
      {visible ? (
        <CameraView ref={camara} style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={alLeer} onMountError={() => setMensaje(t.camara.fallaCamara)} />
      ) : null}
      <View style={e.arriba} pointerEvents="none">
        <Text style={e.ayuda} accessibilityLiveRegion="polite">{mensaje || t.camara.ayuda}</Text>
      </View>
      <View style={e.abajo}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.camara.tomar} disabled={ocupada} onPress={tomar} style={({ pressed }) => [e.disparador, (pressed || ocupada) && { opacity: 0.6 }]}>
          <View style={e.centro} />
        </Pressable>
        {sinCabana ? <Despues claro texto={t.visita.despues} /> : null}
      </View>
    </View>
  );
}

function Despues({ texto, claro }: { texto: string; claro?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.navigate('/')} style={[e.despues, claro && { backgroundColor: 'rgba(12,30,22,0.82)' }]}>
      <Text style={[e.despuesTexto, claro && { color: '#FFFFFF' }]}>{texto}</Text>
    </Pressable>
  );
}

const e = StyleSheet.create({
  despues: { minHeight: 46, borderRadius: 23, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  despuesTexto: { fontSize: 16, fontWeight: '700', color: color.bosque },
  negro: { flex: 1, backgroundColor: '#0B0F0D' },
  permiso: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  titulo: { fontSize: 24, lineHeight: 30, fontWeight: '800', color: color.bosque },
  texto: { fontSize: 17, lineHeight: 25, color: color.tinta },
  arriba: { position: 'absolute', top: 16, left: 16, right: 16 },
  ayuda: { padding: 14, borderRadius: radio, overflow: 'hidden', backgroundColor: 'rgba(12,30,22,0.82)', color: '#FFFFFF', fontSize: 16, lineHeight: 22, textAlign: 'center' },
  abajo: { position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center', gap: 16 },
  disparador: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  centro: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFFFFF' },
  foto: { width: '100%', aspectRatio: 1 },
  resultado: { padding: 20, gap: 16 },
});
