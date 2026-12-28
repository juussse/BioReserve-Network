import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Filtros, type Icono } from '../../componentes/ui';
import { buscarEspecie } from '../../especies/catalogo';
import { FotoEspecie } from '../../especies/FotoEspecie';
import { useTextos } from '../../idioma/IdiomaContexto';
import { REGISTRO_ACTIVO } from '../../lib/config';
import { color, letra, radio, sombra } from '../../lib/tema';
import { distancia, type Punto, textoDistancia } from '../../mapa/geo';
import { ICONOS_LUGAR, type Lugar } from '../../mapa/lugares';
import { BotonMapa, type MandoMapa, MapaReserva } from '../../mapa/MapaReserva';
import { PUBLICADOS } from '../../mapa/publicados';
import { useUbicacion } from '../../mapa/useUbicacion';
import { useRegistro } from '../../registro/RegistroContexto';

const PUNTO_RESERVA: Punto = [-97.51, 15.967];

export default function Mapa() {
  const { lugares: propios } = useRegistro();
  const t = useTextos();
  const { top } = useSafeAreaInsets();
  const { ubicacion, estado, activar } = useUbicacion();
  const [filtro, setFiltro] = useState<'todo' | 'fauna' | 'servicios'>('todo');
  const [elegido, setElegido] = useState<string | null>(null);
  const mapa = useRef<MandoMapa>(null);
  const todos = REGISTRO_ACTIVO ? [...PUBLICADOS, ...propios] : PUBLICADOS;
  const lugares = todos.filter((l) => filtro === 'todo' || (l.tipo === 'fauna') === (filtro === 'fauna'));
  const lugar = lugares.find((l) => l.id === elegido);
  const lejos = ubicacion ? distancia(ubicacion.punto, PUNTO_RESERVA) : 0;
  const dentro = lejos < 2500;
  const listo = estado === 'listo';

  useEffect(() => { if (listo && ubicacion && dentro) mapa.current?.centrar(ubicacion.punto); }, [listo]); // eslint-disable-line react-hooks/exhaustive-deps

  const mensaje = estado === 'negado' ? t.mapa.negado
    : estado === 'error' ? t.mapa.error
      : estado === 'buscando' ? t.mapa.buscando
        : listo && !dentro ? t.mapa.lejos(textoDistancia(lejos)) : null;

  return (
    <View style={{ flex: 1 }}>
      <MapaReserva mando={mapa} lugares={lugares} ubicacion={dentro ? ubicacion : null} elegido={elegido} onElegir={(id) => setElegido(id === elegido ? null : id)} arriba={top + 64}>
        <BotonMapa icono={listo ? 'locate' : 'locate-outline'} etiqueta={t.mapa.ver} activo={listo && dentro} onPress={() => (listo && ubicacion && dentro ? mapa.current?.centrar(ubicacion.punto) : activar())} />
      </MapaReserva>
      <View style={[e.arriba, { top: top + 12 }]} pointerEvents="box-none">
        <Filtros opciones={[['todo', t.fauna.todo], ['fauna', t.fauna.corto], ['servicios', t.mapa.servicios]]} valor={filtro} onCambio={setFiltro} />
        {mensaje ? <Text style={e.mensaje} accessibilityLiveRegion="polite">{mensaje}</Text> : null}
      </View>
      <View style={e.pie}>
        <View style={e.asa} />
        {lugar ? <Animated.View key={lugar.id} entering={FadeInDown.duration(220)}><Detalle lugar={lugar} /></Animated.View> : <Text style={e.vacio}>{lugares.length ? t.mapa.toca : t.mapa.sinLugares}</Text>}
        <View style={e.fuentes}>
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => openBrowserAsync('https://www.openstreetmap.org/copyright')}><Text style={e.fuente}>© OpenStreetMap</Text></Pressable>
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => openBrowserAsync('https://s2maps.eu')}><Text style={e.fuente}>Sentinel-2 cloudless by EOX (Copernicus 2016)</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

function Detalle({ lugar }: { lugar: Lugar }) {
  const t = useTextos();
  const especie = buscarEspecie(lugar.especie);
  const nota = lugar.notas || (lugar.tipo === 'fauna' ? t.ficha.cuidarTexto : '');
  const icono: Icono = ICONOS_LUGAR[lugar.tipo];
  const cuerpo = (
    <>
      {especie ? <FotoEspecie especie={especie} style={{ width: 72, height: 72, borderRadius: 12 }} /> : <View style={e.icono}><Ionicons name={icono} size={26} color={color.bosque} /></View>}
      <View style={e.datos}>
        <Text style={e.nombre}>{lugar.nombre}</Text>
        {nota ? <Text style={e.nota}>{nota}</Text> : null}
      </View>
      {especie ? <Ionicons name="chevron-forward" size={20} color={color.hoja} style={{ alignSelf: 'center', marginRight: 12 }} /> : null}
    </>
  );
  return especie
    ? <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/especie/[id]', params: { id: especie.id } })} style={({ pressed }) => [e.tarjeta, pressed && { opacity: 0.85 }]}>{cuerpo}</Pressable>
    : <View style={e.tarjeta}>{cuerpo}</View>;
}

const e = StyleSheet.create({
  arriba: { position: 'absolute', left: 16, right: 16, gap: 10 },
  mensaje: { marginRight: 60, padding: 12, borderRadius: 12, overflow: 'hidden', backgroundColor: color.papel, fontSize: 15, lineHeight: 21, color: color.tinta, ...sombra },
  pie: { marginTop: -28, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, gap: 10, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: color.hielo, boxShadow: '0px -2px 12px rgba(0,0,0,0.12)' },
  asa: { alignSelf: 'center', width: 32, height: 4, borderRadius: 2, backgroundColor: color.borde, opacity: 0.6, marginBottom: 4 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icono: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: color.cielo },
  datos: { flex: 1, paddingVertical: 4, gap: 2, justifyContent: 'center' },
  nombre: { fontSize: 18, lineHeight: 24, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 15, lineHeight: 21, color: color.tinta },
  vacio: { fontSize: 16, lineHeight: 23, color: color.tinta },
  fuentes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fuente: { fontSize: 11, color: color.tenue, textDecorationLine: 'underline' },
});
