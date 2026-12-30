import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { BotonBorrar } from '../../componentes/formulario';
import { Boton } from '../../componentes/ui';
import { color, letra, radio } from '../../lib/tema';
import { CLASES_ZONA, codigoDe, iconoLugar, TIPOS_LUGAR } from '../../mapa/lugares';
import { textoDistancia } from '../../mapa/geo';
import { aGeoJsonTodo, grupoDe, largo, type Sendero } from '../../mapa/senderos';
import { PUBLICADOS } from '../../mapa/publicados';
import { exportar } from '../../registro/exportar';
import { useRegistro } from '../../registro/RegistroContexto';
import { cambiarPrueba, reubicar } from '../../mapa/simulacion';
import { useMensajes } from '../../componentes/Mensajes';
import { ajusteActual, textoAjuste, useAjusteMapa } from '../../mapa/ajusteMapa';

/** Herramienta interna, solo en español. No aparece en la versión para las tiendas. */
export default function Registro() {
  const { lugares, quitar, senderos, quitarSendero, prueba, borrarPrueba } = useRegistro();
  const { mostrar } = useMensajes();
  // Grabaciones agrupadas por sendero, en el orden en que se grabaron.
  const grupos = useMemo(() => {
    const m = new Map<string, Sendero[]>();
    [...senderos].sort((x, y) => x.fecha.localeCompare(y.fecha)).forEach((s) => { const g = grupoDe(s); m.set(g, [...(m.get(g) ?? []), s]); });
    return [...m.entries()];
  }, [senderos]);
  const [error, setError] = useState('');
  const ajuste = useAjusteMapa();

  const enviar = async () => {
    setError('');
    const nuevos = new Set(lugares.map((x) => x.id));
    // Una zona marcada aquí reemplaza la aproximada que trae la app (por ejemplo, las cabañas).
    const marcadas = new Set(lugares.flatMap((l) => (l.tipo === 'zona' && l.clase ? [l.clase] : [])));
    try {
      await exportar(`${prueba ? 'prueba-' : ''}lugares-${new Date().toISOString().slice(0, 10)}.geojson`, JSON.stringify({
        ...JSON.parse(aGeoJsonTodo([...PUBLICADOS.filter((x) => !nuevos.has(x.id) && !(x.clase && marcadas.has(x.clase))), ...lugares], senderos)),
        // Cuánto se movió el dibujo del mapa en la reserva (Ajustar el dibujo del mapa).
        ajusteMapa: { este_m: ajusteActual().este, norte_m: ajusteActual().norte },
      }, null, 1));
    } catch {
      setError('No se pudo exportar. Intenta de nuevo.');
    }
  };

  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <View style={[e.prueba, prueba && e.pruebaActiva]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Ionicons name="flask-outline" size={22} color={prueba ? '#3D2A00' : color.tenue} />
          <Text style={[e.nombre, { flex: 1 }]}>Modo prueba</Text>
          <Switch value={prueba} onValueChange={(v) => { cambiarPrueba(v); mostrar(v ? 'Modo prueba activado: apareces en las cabañas.' : 'Modo prueba desactivado.'); }}
            trackColor={{ true: color.hoja, false: color.borde }} thumbColor={color.papel} accessibilityLabel="Modo prueba" />
        </View>
        <Text style={e.detalle}>
          {prueba
            ? 'Tu posición está trasladada a la reserva: empiezas frente a las cabañas y te mueves igual que caminas. Lo que marques ahora se guarda aparte y no se mezcla con lo real.'
            : 'Para probar desde donde estés: te coloca en las cabañas de la reserva y te mueve conforme caminas. Lo que marques en este modo se guarda aparte.'}
        </Text>
        {prueba ? (
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <Boton tipo="contorno" icono="refresh" texto="Volver a las cabañas" onPress={() => { reubicar(); mostrar('Con la siguiente lectura del GPS vuelves a las cabañas.'); }} />
            <BotonBorrar texto="Borrar todo lo de prueba" confirmar="Toca otra vez para borrar" onPress={() => { borrarPrueba().then(() => mostrar('Se borró lo de prueba.')).catch(() => setError('No se pudo borrar.')); }} />
          </View>
        ) : null}
      </View>
      <Boton icono="location" texto="Marcar punto" onPress={() => router.push('/registro/lugar')} />
      <Boton tipo="tonal" icono="walk-outline" texto="Grabar sendero" onPress={() => router.push('/registro/sendero')} />
      <Boton tipo="contorno" icono="move-outline" texto={ajuste.este || ajuste.norte ? `Ajustar el mapa · ${textoAjuste(ajuste).toLowerCase()}` : 'Ajustar el dibujo del mapa'} onPress={() => router.push('/registro/ajustar')} />
      {grupos.length ? (
        <>
          <Text style={e.grupo} accessibilityRole="header">Senderos</Text>
          <Text style={e.detalle}>Graba cada sendero varias veces, de ser posible con distintos teléfonos: al publicarlo se combinan todas las grabaciones para acercarse al trazo real.</Text>
          {grupos.map(([grupo, lista]) => (
            <View key={grupo} style={e.lista}>
              <View style={[e.fila, { paddingBottom: 4 }]}>
                <Ionicons name="walk-outline" size={22} color={color.hoja} />
                <View style={{ flex: 1 }}>
                  <Text style={e.nombre}>{lista[0].nombre}</Text>
                  <Text style={e.detalle}>{lista.length === 1 ? '1 grabación' : `${lista.length} grabaciones`}</Text>
                </View>
                <Boton tipo="tonal" icono="refresh" texto="Grabar otra vez" onPress={() => router.push({ pathname: '/registro/sendero', params: { nombre: lista[0].nombre, grupo } })} />
              </View>
              {lista.map((s, j) => (
                <View key={s.id} style={[e.fila, { minHeight: 48, paddingVertical: 4, paddingLeft: 48 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={e.detalle}>{`Grabación ${j + 1}: ${s.puntos.length} puntos, ${textoDistancia(largo(s.puntos))}${s.dispositivo ? ` · ${s.dispositivo}` : ''}`}</Text>
                  </View>
                  <BotonBorrar texto="Quitar" confirmar="Confirmar" onPress={() => { quitarSendero(s.id).catch(() => setError('No se pudo quitar. Intenta de nuevo.')); }} />
                </View>
              ))}
            </View>
          ))}
        </>
      ) : null}
      <Text style={e.grupo} accessibilityRole="header">Puntos</Text>
      {lugares.length ? (
          <View style={e.lista}>
            {lugares.map((l) => (
              <View key={l.id} style={e.fila}>
                <Ionicons name={iconoLugar(l)} size={22} color={l.tipo === 'riesgo' ? '#B3361F' : color.hoja} />
                <View style={{ flex: 1 }}>
                  <Text style={e.nombre}>{l.nombre}</Text>
                  <Text style={e.detalle}>{l.tipo === 'zona' && l.clase ? `Zona: ${CLASES_ZONA[l.clase]}` : TIPOS_LUGAR[l.tipo]}{codigoDe(l) ? ` · ID ${codigoDe(l)}` : ''}{l.ajustado ? ', ajustado a mano' : l.precision ? `, ±${Math.round(l.precision)} m` : ''}</Text>
                </View>
                <BotonBorrar texto="Quitar" confirmar="Confirmar" onPress={() => { quitar(l.id).catch(() => setError('No se pudo quitar. Intenta de nuevo.')); }} />
              </View>
            ))}
          </View>
      ) : <Text style={e.texto}>Aún no hay puntos. Párate en un lugar, por ejemplo los baños, y toca “Marcar punto”.</Text>}
      {lugares.length || senderos.length ? (
        <>
          <Boton icono="share-outline" texto="Exportar" onPress={enviar} />
          <Text style={e.detalle}>Exporta antes de desinstalar la app: los puntos y senderos solo están en este teléfono. El archivo lleva todo junto.</Text>
        </>
      ) : null}
      {error ? <Text style={e.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, gap: 14, paddingBottom: 40 },
  grupo: { fontSize: 21, fontFamily: letra.medio, color: color.bosque, marginTop: 10 },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  lista: { backgroundColor: color.hielo, borderRadius: radio },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 60 },
  nombre: { fontSize: 17, color: color.tinta },
  detalle: { fontSize: 14, lineHeight: 20, color: color.tenue },
  error: { fontSize: 15, color: '#9A2F22' },
  prueba: { gap: 8, padding: 14, borderRadius: radio, backgroundColor: color.hielo },
  pruebaActiva: { backgroundColor: '#FFEFC9' },
});
