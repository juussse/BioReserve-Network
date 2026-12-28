import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRegistro } from '../../registro/RegistroContexto';
import { PRECISION_MAXIMA } from '../../registro/grabador';
import { BotonBorrar } from '../../componentes/formulario';
import { Aviso, Boton } from '../../componentes/ui';
import { color, letra } from '../../lib/tema';
import { textoDistancia, textoTiempo } from '../../mapa/geo';
import { type MandoMapa, MapaReserva } from '../../mapa/MapaReserva';
import { PUBLICADOS } from '../../mapa/publicados';

export default function Grabar() {
  const { fase, trazo, segundos, lectura, problema, datos, comenzar, pausar, terminar, descartar } = useRegistro();
  const mapa = useRef<MandoMapa>(null);
  const { bottom } = useSafeAreaInsets();
  const hayLectura = lectura !== null;
  const debil = hayLectura && lectura.precision > PRECISION_MAXIMA;

  // Centra al recibir la primera posición; después respeta donde la persona mueva el mapa.
  useEffect(() => { if (lectura) mapa.current?.centrar(lectura.punto); }, [hayLectura]); // eslint-disable-line react-hooks/exhaustive-deps

  const guardar = async () => {
    const id = await terminar();
    if (id) router.replace({ pathname: '/registro/ruta/[id]', params: { id } });
  };

  return (
    <View style={{ flex: 1 }}>
      <MapaReserva mando={mapa} rutas={PUBLICADOS.rutas} lugares={PUBLICADOS.lugares} borradores={datos} enCurso={trazo.tramos} ubicacion={lectura} zoomInicial={1} />
      <View style={[e.panel, { paddingBottom: 16 + bottom }]}>
        <View style={e.cifras}>
          <Cifra nombre="Distancia" valor={textoDistancia(trazo.metros)} />
          <Cifra nombre="Tiempo" valor={textoTiempo(segundos)} />
          <Cifra nombre="Precisión" valor={lectura ? `±${Math.round(lectura.precision)} m` : 'Sin señal'} />
        </View>
        {problema ? <Aviso icono="warning-outline" texto={problema} /> : null}
        {debil && fase === 'grabando' ? <Aviso icono="cellular-outline" texto="Señal GPS débil. Espera en un lugar despejado; estos puntos no se graban." /> : null}
        {fase === 'inactiva' ? (
          <>
            <Text style={e.nota}>Mantén la app abierta y la pantalla encendida mientras caminas. Funciona sin internet.</Text>
            <Boton icono="play" texto="Comenzar" onPress={comenzar} />
          </>
        ) : fase === 'grabando' ? (
          <Boton icono="pause" texto="Pausar" onPress={pausar} />
        ) : (
          <>
            <Boton icono="checkmark" texto="Terminar y guardar" onPress={guardar} />
            <Boton tipo="contorno" icono="play" texto="Continuar" onPress={comenzar} />
            <BotonBorrar texto="Descartar recorrido" confirmar="Sí, descartar" onPress={async () => { await descartar(); router.back(); }} />
          </>
        )}
      </View>
    </View>
  );
}

const Cifra = ({ nombre, valor }: { nombre: string; valor: string }) => (
  <View style={{ flex: 1 }}>
    <Text style={e.nombre}>{nombre}</Text>
    <Text style={e.valor}>{valor}</Text>
  </View>
);

const e = StyleSheet.create({
  panel: { backgroundColor: color.papel, padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: color.linea },
  cifras: { flexDirection: 'row', gap: 8 },
  nombre: { fontSize: 13, color: color.tenue },
  valor: { fontSize: 21, fontFamily: letra.titulo, color: color.bosque, fontVariant: ['tabular-nums'] },
  nota: { fontSize: 15, lineHeight: 21, color: color.tenue },
});
