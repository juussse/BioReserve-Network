import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FotoSuave } from '../../componentes/Portada';
import { Aparece, Aviso, Boton, type Icono, Punto, Renglon, Tarjeta } from '../../componentes/ui';
import { useTextos } from '../../idioma/IdiomaContexto';
import { validarCabana } from '../../lib/qr';
import { color, letra, radio } from '../../lib/tema';
import { useVisita } from '../../visita/VisitaContexto';

/** Mismo orden que `cabana.reglas` en los textos. */
const ICONOS_REGLA: Icono[] = ['lock-closed-outline', 'fast-food-outline', 'bulb-outline', 'water-outline', 'moon-outline', 'trash-outline'];

export default function Bienvenida() {
  const { numero } = useLocalSearchParams<{ numero: string }>();
  const { bottom } = useSafeAreaInsets();
  const cabana = validarCabana(numero);
  const t = useTextos();
  const visita = useVisita();
  const { ponerCabana } = visita;
  const nueva = cabana !== null && !visita.cargando && visita.cabana !== cabana;
  useEffect(() => { if (nueva) ponerCabana(cabana); }, [nueva, cabana, ponerCabana]);

  // Desde la cámara vuelve a Inicio, donde queda la tarjeta de la cabaña.
  const cerrar = () => { if (router.canGoBack()) router.back(); router.navigate('/'); };

  if (cabana === null) {
    return (
      <View style={[e.cuerpo, { flex: 1, justifyContent: 'center' }]}>
        <Text style={e.titulo}>{t.cabana.noExiste}</Text>
        <Text style={e.nota}>{t.cabana.revisa}</Text>
        <Boton texto={t.volver} onPress={cerrar} />
      </View>
    );
  }

  const { estancia, seguridad } = t.apartados;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        <FotoSuave foto="flor" alto={270} />
        <View style={e.cuerpo}>
          <View>
            <Text style={e.titulo} accessibilityRole="header">{t.cabana.nombre} {cabana}</Text>
            <Text style={e.nota}>{t.cabana.vistazo}</Text>
          </View>
          <View style={e.cuadricula}>
            {t.cabana.reglas.map((r, i) => (
              <Aparece key={r} i={i} style={e.regla}>
                <Ionicons name={ICONOS_REGLA[i]} size={30} color={color.hoja} />
                <Text style={e.reglaTexto}>{r}</Text>
              </Aparece>
            ))}
          </View>
          {estancia.pendiente ? <Aviso icono="time-outline" texto={`${t.porConfirmar} ${estancia.pendiente}`} /> : null}
          <Tarjeta>
            <Text style={e.subtitulo} accessibilityRole="header">{seguridad.titulo}</Text>
            {seguridad.puntos.map((p) => <Punto key={p} texto={p} />)}
            {seguridad.pendiente ? <Aviso icono="time-outline" texto={`${t.porConfirmar} ${seguridad.pendiente}`} /> : null}
          </Tarjeta>
          <Renglon icono="call-outline" titulo={t.emergencia.titulo} nota={t.emergencia.llamar} onPress={() => router.push('/seguridad')} />
        </View>
      </ScrollView>
      <View style={[e.pie, { paddingBottom: 12 + bottom }]}>
        <Boton texto={t.cabana.entendido} onPress={cerrar} />
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { paddingHorizontal: 20, paddingBottom: 28, gap: 18 },
  titulo: { fontSize: 38, lineHeight: 44, fontFamily: letra.titulo, color: color.bosque },
  subtitulo: { fontSize: 20, lineHeight: 25, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 16, lineHeight: 23, color: color.tenue },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  regla: { flexBasis: '46%', flexGrow: 1, minHeight: 116, padding: 16, gap: 12, justifyContent: 'space-between', borderRadius: radio, backgroundColor: color.hielo },
  reglaTexto: { fontSize: 17, lineHeight: 22, fontFamily: letra.medio, color: color.bosque },
  pie: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: color.fondo },
});
