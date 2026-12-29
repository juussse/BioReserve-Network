import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Filtros, type Icono } from '../../componentes/ui';
import { buscarEspecie } from '../../especies/catalogo';
import { FotoEspecie } from '../../especies/FotoEspecie';
import { useTextos } from '../../idioma/IdiomaContexto';
import { REGISTRO_ACTIVO } from '../../lib/config';
import { color, letra, sombra } from '../../lib/tema';
import { distancia, type Punto, textoDistancia } from '../../mapa/geo';
import { CERCA_METROS, codigoDe, iconoLugar, type Lugar } from '../../mapa/lugares';
import { FOTOS_PUNTOS } from '../../contenido/fotosPuntos';
import { BotonMapa, type MandoMapa, MapaReserva } from '../../mapa/MapaReserva';
import { PUBLICADOS } from '../../mapa/publicados';
import { useUbicacion } from '../../mapa/useUbicacion';
import { useRegistro } from '../../registro/RegistroContexto';
import { useMoverPunto } from '../../registro/useMoverPunto';
import { usePrueba } from '../../mapa/simulacion';
import { enMapa } from '../../mapa/entorno';
import { sesgar } from '../../mapa/sesgo';
import { LINEAS_CAMINABLES, SENDEROS } from '../../mapa/senderosPublicados';
import { AvisoPrueba } from '../../registro/AvisoPrueba';

const PUNTO_RESERVA: Punto = [-97.51, 15.967];

export default function Mapa() {
  const { lugares: propios, senderos } = useRegistro();
  // En la versión de prueba, los puntos marcados en este teléfono se pueden arrastrar aquí también
  // (las zonas de riesgo solo en el registro, para no tapar el degradado).
  const { onMover } = useMoverPunto();
  const prueba = usePrueba();
  const moviles = useMemo(() => (REGISTRO_ACTIVO ? new Set(propios.filter((l) => l.tipo !== 'riesgo').map((l) => l.id)) : undefined), [propios]);
  const t = useTextos();
  const { top } = useSafeAreaInsets();
  const { ubicacion, estado, activar } = useUbicacion();
  const [filtro, setFiltro] = useState<'todo' | 'flora' | 'interes' | 'zona'>('todo');
  const [elegido, setElegido] = useState<string | null>(null);
  const mapa = useRef<MandoMapa>(null);
  const todos = REGISTRO_ACTIVO ? [...PUBLICADOS, ...propios] : PUBLICADOS;
  // Las zonas de riesgo se ven siempre, con cualquier filtro.
  const lugares = todos.filter((l) => filtro === 'todo' || l.tipo === filtro || l.tipo === 'riesgo');
  const lugar = lugares.find((l) => l.id === elegido);
  const lejos = ubicacion ? distancia(ubicacion.punto, PUNTO_RESERVA) : 0;
  // Dentro del mapa (alrededores incluidos): se ve el punto azul y la ruta para llegar.
  const dentro = !!ubicacion && enMapa(ubicacion.punto);
  // El punto azul se dibuja ligeramente inclinado hacia el sendero o camino más cercano, para
  // disimular el ruido del GPS. La distancia a los puntos usa la posición real.
  const lineas = useMemo(() => (REGISTRO_ACTIVO ? [...LINEAS_CAMINABLES, ...senderos.map((x) => x.puntos)] : LINEAS_CAMINABLES), [senderos]);
  const mostrada = useMemo(() => (ubicacion && dentro ? { ...ubicacion, punto: sesgar(ubicacion.punto, lineas, ubicacion.precision) } : null), [ubicacion, dentro, lineas]);
  const trazos = useMemo(() => [...SENDEROS.map((x) => ({ id: x.id, puntos: x.puntos, publicado: true })), ...(REGISTRO_ACTIVO ? senderos : [])], [senderos]);
  const listo = estado === 'listo';

  // Al entrar al mapa se centra en la persona: con la primera lectura del GPS y cada vez que se vuelve a la pestaña.
  const centrado = useRef(false);
  useFocusEffect(useCallback(() => { centrado.current = false; }, []));
  useEffect(() => {
    if (centrado.current || !listo || !ubicacion || !dentro) return;
    centrado.current = true;
    // De camino a la reserva se ve más amplio, para seguir la ruta amarilla.
    mapa.current?.centrar(ubicacion.punto, lejos > 1500 ? 0.45 : undefined);
  });

  const mensaje = estado === 'negado' ? t.mapa.negado
    : estado === 'error' ? t.mapa.error
      : estado === 'buscando' ? t.mapa.buscando
        : listo && !dentro ? t.mapa.lejos(textoDistancia(lejos))
          : listo && lejos > 1500 ? t.mapa.sigue(textoDistancia(lejos)) : null;

  return (
    <View style={{ flex: 1 }}>
      <MapaReserva mando={mapa} lugares={lugares} ubicacion={mostrada} elegido={elegido} onElegir={(id) => setElegido(id === elegido ? null : id)} arriba={top + 64} trazos={trazos} moviles={moviles} onMover={onMover}>
        <BotonMapa icono={listo ? 'locate' : 'locate-outline'} etiqueta={t.mapa.ver} activo={listo && dentro} onPress={() => (listo && ubicacion && dentro ? mapa.current?.centrar(ubicacion.punto, lejos > 1500 ? 0.45 : undefined) : activar())} />
      </MapaReserva>
      <View style={[e.arriba, { top: top + 12 }]} pointerEvents="box-none">
        <Filtros opciones={[['todo', t.fauna.todo], ['flora', t.mapa.filtroFlora], ['interes', t.mapa.filtroInteres], ['zona', t.mapa.filtroZonas]]} valor={filtro} onCambio={setFiltro} />
        {prueba ? <AvisoPrueba style={{ alignSelf: 'flex-start' }} /> : null}
        {mensaje ? <Text style={e.mensaje} accessibilityLiveRegion="polite">{mensaje}</Text> : null}
      </View>
      <Animated.View layout={LinearTransition.duration(240)} style={e.pie}>
        <View style={e.asa} />
        {lugar ? <Animated.View key={lugar.id} entering={FadeInDown.duration(220)}><Detalle lugar={lugar} aqui={listo && ubicacion ? ubicacion.punto : null} /></Animated.View> : <Animated.Text entering={FadeIn.duration(220)} style={e.vacio}>{lugares.length ? t.mapa.toca : t.mapa.sinLugares}</Animated.Text>}
        <View style={e.fuentes}>
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => openBrowserAsync('https://www.openstreetmap.org/copyright')}><Text style={e.fuente}>© OpenStreetMap</Text></Pressable>
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => openBrowserAsync('https://s2maps.eu')}><Text style={e.fuente}>Sentinel-2 cloudless by EOX (Copernicus 2016 y 2020)</Text></Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

/**
 * Lo que dice un punto al tocarlo. Las plantas y los puntos de interés solo muestran su
 * información a quien está cerca; de lejos invitan a acercarse.
 */
function Detalle({ lugar, aqui }: { lugar: Lugar; aqui: Punto | null }) {
  const t = useTextos();
  const chico = lugar.tipo === 'flora' || lugar.tipo === 'interes';
  const metros = aqui ? distancia(aqui, lugar.punto) : null;
  const cerca = !chico || (metros !== null && metros <= CERCA_METROS);
  const especie = cerca ? buscarEspecie(lugar.especie) : undefined;
  const clase = chico ? (lugar.tipo === 'flora' ? t.mapa.flora : t.mapa.interes) : lugar.clase ? t.mapa.zonas[lugar.clase] : null;
  const titulo = cerca ? lugar.nombre : clase ?? lugar.nombre;
  const nota = cerca ? lugar.notas : metros !== null ? t.mapa.acercate(textoDistancia(metros)) : t.mapa.acercateSin;
  const tinte = lugar.tipo === 'flora' ? VERDE_FLORA : lugar.tipo === 'interes' ? AMBAR_INTERES : null;
  const icono: Icono = iconoLugar(lugar);
  const cuerpo = (
    <>
      {especie ? <FotoEspecie especie={especie} style={{ width: 72, height: 72, borderRadius: 12 }} />
        : lugar.clase === 'entrada' ? <View style={[e.icono, { backgroundColor: color.papel }]}><Image source={require('../../../assets/logo.png')} style={{ width: 44, height: 44 }} contentFit="contain" /></View>
        : <View style={[e.icono, tinte && { backgroundColor: tinte }]}><Ionicons name={icono} size={26} color={tinte ? color.papel : color.bosque} /></View>}
      <View style={e.datos}>
        {cerca && clase && clase !== lugar.nombre ? <Text style={e.clase}>{clase}</Text> : null}
        <Text style={e.nombre}>{titulo}</Text>
        {nota ? <Text style={e.nota}>{nota}</Text> : null}
      </View>
      {especie ? <Ionicons name="chevron-forward" size={20} color={color.hoja} style={{ alignSelf: 'center' }} /> : null}
    </>
  );
  const tarjeta = especie
    ? <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/especie/[id]', params: { id: especie.id } })} style={({ pressed }) => [e.tarjeta, pressed && { opacity: 0.85 }]}>{cuerpo}</Pressable>
    : <View style={e.tarjeta}>{cuerpo}</View>;
  return (
    <>
      {tarjeta}
      {chico && cerca ? <FotoPunto lugar={lugar} /> : null}
    </>
  );
}

/**
 * Foto de la planta o del punto de interés, abajo de la tarjeta, que se funde hacia arriba con la
 * hoja. En la versión de prueba, si aún no tiene foto, muestra el espacio con su ID.
 */
function FotoPunto({ lugar }: { lugar: Lugar }) {
  const codigo = codigoDe(lugar);
  const foto = codigo ? FOTOS_PUNTOS[codigo] : undefined;
  if (!foto) {
    return REGISTRO_ACTIVO && codigo ? (
      <Animated.View entering={FadeIn.duration(300)} style={e.sinFoto}>
        <Ionicons name="image-outline" size={22} color={color.tenue} />
        <Text style={e.sinFotoTexto}>Foto pendiente · ID {codigo}</Text>
      </Animated.View>
    ) : null;
  }
  return (
    <Animated.View entering={FadeIn.duration(360)} style={e.foto}>
      <Image source={foto} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessibilityIgnoresInvertColors />
      <LinearGradient colors={[color.hielo, 'rgba(235,240,234,0)']} locations={[0, 1]} style={e.fotoDegradado} pointerEvents="none" />
      {REGISTRO_ACTIVO && codigo ? <Text style={e.fotoCodigo}>{codigo}</Text> : null}
    </Animated.View>
  );
}

const VERDE_FLORA = '#2E9E5B';
const AMBAR_INTERES = '#E39A2D';

const e = StyleSheet.create({
  arriba: { position: 'absolute', left: 16, right: 16, gap: 10 },
  mensaje: { marginRight: 60, padding: 12, borderRadius: 12, overflow: 'hidden', backgroundColor: color.papel, fontSize: 15, lineHeight: 21, color: color.tinta, ...sombra },
  pie: { marginTop: -28, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, gap: 10, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: color.hielo, boxShadow: '0px -2px 12px rgba(0,0,0,0.12)' },
  asa: { alignSelf: 'center', width: 32, height: 4, borderRadius: 2, backgroundColor: color.borde, opacity: 0.6, marginBottom: 4 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  foto: { height: 170, marginHorizontal: -20, marginTop: 4, overflow: 'hidden' },
  fotoDegradado: { position: 'absolute', left: 0, right: 0, top: 0, height: 80 },
  fotoCodigo: { position: 'absolute', right: 12, bottom: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden', fontSize: 12, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.5)' },
  sinFoto: { minHeight: 80, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.borde, alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 4 },
  sinFotoTexto: { fontSize: 13, color: color.tenue },
  icono: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: color.cielo },
  datos: { flex: 1, paddingVertical: 4, gap: 2, justifyContent: 'center' },
  clase: { fontSize: 12, lineHeight: 16, letterSpacing: 0.4, color: color.tenue },
  nombre: { fontSize: 18, lineHeight: 24, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 15, lineHeight: 21, color: color.tinta },
  vacio: { fontSize: 16, lineHeight: 23, color: color.tinta },
  fuentes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fuente: { fontSize: 11, color: color.tenue, textDecorationLine: 'underline' },
});
