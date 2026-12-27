import { openBrowserAsync } from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRegistro } from '../../registro/RegistroContexto';
import { REGISTRO_ACTIVO } from '../../lib/config';
import { color, radio } from '../../lib/tema';
import { distancia, textoDistancia } from '../../mapa/geo';
import { BotonMapa, type MandoMapa, MapaReserva } from '../../mapa/MapaReserva';
import { PUBLICADOS } from '../../mapa/publicados';
import { DIFICULTADES, type Ruta } from '../../mapa/recorridos';
import { useUbicacion } from '../../mapa/useUbicacion';

export default function Mapa() {
  const { datos } = useRegistro();
  const { ubicacion, estado, activar } = useUbicacion();
  const [elegida, setElegida] = useState<string | null>(null);
  const mapa = useRef<MandoMapa>(null);
  const rutas = REGISTRO_ACTIVO ? [...PUBLICADOS.rutas, ...datos.rutas] : PUBLICADOS.rutas;
  const lejos = ubicacion ? distancia(ubicacion.punto, PUNTO_RESERVA) : 0;
  const dentro = lejos < 2500;
  const listo = estado === 'listo';

  useEffect(() => { if (listo && ubicacion && dentro) mapa.current?.centrar(ubicacion.punto); }, [listo]); // eslint-disable-line react-hooks/exhaustive-deps

  const elegir = (id: string) => {
    const r = rutas.find((x) => x.id === id);
    setElegida(id === elegida ? null : id);
    if (r && id !== elegida) mapa.current?.encuadrar(r.tramos);
  };

  const mensaje = estado === 'negado' ? 'Activa el permiso de ubicación en los ajustes del teléfono para ver dónde estás.'
    : estado === 'error' ? 'No hay señal GPS. Intenta en un lugar despejado.'
      : estado === 'buscando' ? 'Buscando tu ubicación…'
        : listo && !dentro ? `Estás a ${textoDistancia(lejos)} de la reserva.` : null;

  return (
    <View style={{ flex: 1 }}>
      <MapaReserva mando={mapa} rutas={PUBLICADOS.rutas} lugares={PUBLICADOS.lugares} borradores={REGISTRO_ACTIVO ? datos : undefined} ubicacion={dentro ? ubicacion : null} elegida={elegida} onElegir={elegir}>
        <BotonMapa icono={listo ? 'locate' : 'locate-outline'} etiqueta="Ver dónde estoy" activo={listo && dentro} onPress={() => (listo && ubicacion && dentro ? mapa.current?.centrar(ubicacion.punto) : activar())} />
      </MapaReserva>
      {mensaje ? <Text style={e.mensaje} accessibilityLiveRegion="polite">{mensaje}</Text> : null}
      <View style={e.pie}>
        {rutas.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={e.rutas}>
            {rutas.map((r) => <Tarjeta key={r.id} ruta={r} activa={r.id === elegida} borrador={!PUBLICADOS.rutas.includes(r)} onPress={() => elegir(r.id)} />)}
          </ScrollView>
        ) : <Text style={e.vacio}>Los senderos aparecerán aquí cuando la reserva los registre.</Text>}
        <View style={e.fuentes}>
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => openBrowserAsync('https://www.openstreetmap.org/copyright')}><Text style={e.fuente}>© OpenStreetMap</Text></Pressable>
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => openBrowserAsync('https://s2maps.eu')}><Text style={e.fuente}>Sentinel-2 cloudless by EOX (Copernicus 2016 y 2017)</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

const PUNTO_RESERVA: [number, number] = [-97.51, 15.967];

function Tarjeta({ ruta, activa, borrador, onPress }: { ruta: Ruta; activa: boolean; borrador: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: activa }} onPress={onPress} style={[e.tarjeta, activa && { borderColor: '#D9480F', borderWidth: 2, padding: 11 }]}>
      <Text style={e.nombre} numberOfLines={1}>{ruta.nombre}</Text>
      <Text style={e.detalle}>{textoDistancia(ruta.metros)}, {DIFICULTADES[ruta.dificultad].toLowerCase()}{borrador ? ', sin publicar' : ''}</Text>
      {activa && ruta.notas ? <Text style={e.detalle}>{ruta.notas}</Text> : null}
    </Pressable>
  );
}

const e = StyleSheet.create({
  mensaje: { position: 'absolute', left: 14, right: 76, top: 14, padding: 12, borderRadius: radio, overflow: 'hidden', backgroundColor: color.papel, fontSize: 15, lineHeight: 21, color: color.tinta },
  pie: { backgroundColor: color.papel, borderTopWidth: 1, borderTopColor: color.linea, paddingVertical: 12, gap: 8 },
  rutas: { paddingHorizontal: 14, gap: 10 },
  tarjeta: { width: 210, padding: 12, gap: 2, borderRadius: radio, borderWidth: 1, borderColor: color.linea, backgroundColor: color.fondo },
  nombre: { fontSize: 16, fontWeight: '700', color: color.tinta },
  detalle: { fontSize: 14, lineHeight: 20, color: color.tenue },
  vacio: { paddingHorizontal: 16, fontSize: 15, lineHeight: 21, color: color.tinta },
  fuentes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16 },
  fuente: { fontSize: 11, color: color.tenue, textDecorationLine: 'underline' },
});
