import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BotonBorrar } from '../../componentes/formulario';
import { useMensajes } from '../../componentes/Mensajes';
import { Boton, Tarjeta } from '../../componentes/ui';
import { type Avistamiento, deEspecie, distanciaALaReserva } from '../../especies/avistamientos';
import { useAvistamientos } from '../../especies/AvistamientosContexto';
import { buscarEspecie } from '../../especies/catalogo';
import { rutaFoto } from '../../especies/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra } from '../../lib/tema';
import { fechaLarga } from '../../lib/texto';
import { textoDistancia } from '../../mapa/geo';

/** Todas las veces que la persona vio una especie, con sus fotos. */
export default function Historial() {
  const especie = buscarEspecie(useLocalSearchParams<{ id: string }>().id);
  const t = useTextos();
  const { lista, quitar } = useAvistamientos();
  const { mostrar } = useMensajes();
  const suyos = deEspecie(lista, especie?.id ?? null);
  // Dónde fue: en la reserva (menos de 1.5 km del centro) o a cuánto de ella.
  const lugar = (a: Avistamiento) => {
    const d = distanciaALaReserva(a);
    return d == null ? t.fauna.sinLugar : d < 1500 ? t.fauna.enReserva : t.fauna.aDistancia(textoDistancia(d));
  };
  const hora = (f: string) => new Date(f).toLocaleTimeString(t.local, { hour: 'numeric', minute: '2-digit' });
  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <View>
        <Text style={e.titulo} accessibilityRole="header">{especie ? t.especies[especie.id].nombre : t.fauna.sinId}</Text>
        <Text style={e.nota}>{suyos.length ? t.fauna.veces(suyos.length) : t.fauna.nunca}</Text>
      </View>
      {especie ? <Boton tipo="contorno" texto={t.ficha.ciencia} onPress={() => router.push({ pathname: '/especie/[id]', params: { id: especie.id } })} /> : null}
      {suyos.map((a, i) => (
        <Tarjeta key={a.id} i={i + 1} style={{ padding: 0, gap: 0 }}>
          {a.foto ? <Image source={{ uri: rutaFoto(a.foto) }} accessibilityLabel={t.camara.foto} style={{ width: '100%', aspectRatio: 4 / 3 }} contentFit="cover" /> : null}
          <View style={e.fila}>
            <View style={{ flex: 1 }}>
              <Text style={e.fecha}>{fechaLarga(a.fecha, t)}</Text>
              <Text style={e.nota}>{a.foto ? hora(a.fecha) : `${hora(a.fecha)} · ${t.fauna.sinFoto}`}</Text>
              <Text style={e.nota}>{lugar(a)}</Text>
            </View>
            <BotonBorrar texto={t.fauna.borrar} confirmar={t.fauna.confirmar} onPress={() => { quitar(a.id).catch(() => mostrar(t.fauna.falla)); }} />
          </View>
        </Tarjeta>
      ))}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, paddingBottom: 40, gap: 16 },
  titulo: { fontSize: 31, lineHeight: 37, fontFamily: letra.titulo, color: color.bosque },
  nota: { fontSize: 15, lineHeight: 21, color: color.tenue },
  fecha: { fontSize: 17, lineHeight: 23, fontWeight: '600', color: color.tinta },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 4 },
});
