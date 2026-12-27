import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Acceso } from '../../admin/Acceso';
import { useAdmin } from '../../admin/AdminContexto';
import { exportar } from '../../admin/exportar';
import { BotonBorrar } from '../../componentes/formulario';
import { Aviso, Boton } from '../../componentes/ui';
import { color, radio } from '../../lib/tema';
import { textoDistancia } from '../../mapa/geo';
import { PUBLICADOS } from '../../mapa/publicados';
import { aGeoJson, DIFICULTADES, TIPOS_LUGAR } from '../../mapa/recorridos';

export default function Administracion() {
  const { sesion, datos, fase, cerrarSesion, quitar } = useAdmin();
  const [error, setError] = useState('');
  if (!sesion) return <Acceso />;
  const vacio = !datos.rutas.length && !datos.lugares.length;

  const enviar = async () => {
    setError('');
    const nuevos = new Set([...datos.rutas, ...datos.lugares].map((x) => x.id));
    // Al registrar una entrada real, sale la ubicación aproximada que trae la app.
    const hayEntrada = datos.lugares.some((l) => l.tipo === 'entrada');
    const queda = (x: { id: string }) => !nuevos.has(x.id) && !(hayEntrada && x.id === 'reserva');
    try {
      await exportar(`recorridos-${new Date().toISOString().slice(0, 10)}.geojson`, aGeoJson({
        rutas: [...PUBLICADOS.rutas.filter(queda), ...datos.rutas], lugares: [...PUBLICADOS.lugares.filter(queda), ...datos.lugares],
      }));
    } catch {
      setError('No se pudo exportar. Intenta de nuevo.');
    }
  };

  return (
    <ScrollView contentContainerStyle={e.pagina}>
      {fase === 'inactiva' ? null : (
        <Aviso icono="walk" texto={fase === 'grabando' ? 'Hay una ruta grabándose.' : 'Tienes un recorrido sin terminar.'} accion={{ texto: 'Abrir', onPress: () => router.push('/admin/grabar') }} />
      )}
      <Boton icono="walk" texto="Grabar ruta" onPress={() => router.push('/admin/grabar')} />
      <Boton icono="location" texto="Marcar lugar" onPress={() => router.push('/admin/lugar')} />

      <Text style={e.grupo} accessibilityRole="header">En este teléfono</Text>
      {vacio ? <Text style={e.texto}>Aún no hay rutas ni lugares. Camina un sendero con “Grabar ruta” para registrar el primero.</Text> : (
        <View style={e.lista}>
          {datos.rutas.map((r, i) => (
            <Pressable key={r.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/admin/ruta/[id]', params: { id: r.id } })} style={[e.fila, i > 0 && e.linea]}>
              <Ionicons name="walk" size={22} color={color.hoja} />
              <View style={{ flex: 1 }}>
                <Text style={e.nombre}>{r.nombre}</Text>
                <Text style={e.detalle}>{textoDistancia(r.metros)}, {DIFICULTADES[r.dificultad].toLowerCase()}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={color.tenue} />
            </Pressable>
          ))}
          {datos.lugares.map((l, i) => (
            <View key={l.id} style={[e.fila, (i > 0 || datos.rutas.length > 0) && e.linea]}>
              <Ionicons name="location" size={22} color={color.hoja} />
              <View style={{ flex: 1 }}>
                <Text style={e.nombre}>{l.nombre}</Text>
                <Text style={e.detalle}>{TIPOS_LUGAR[l.tipo]}{l.precision ? `, ±${Math.round(l.precision)} m` : ''}</Text>
              </View>
              <BotonBorrar texto="Quitar" confirmar="Confirmar" onPress={() => quitar(l.id)} />
            </View>
          ))}
        </View>
      )}
      {vacio ? null : (
        <>
          <Boton tipo="donar" icono="share-outline" texto="Exportar para la app" onPress={enviar} />
          <Text style={e.detalle}>El archivo reúne lo publicado y lo nuevo. Las rutas serán visibles para todos cuando se agregue a la app y se publique una versión.</Text>
        </>
      )}
      {error ? <Text style={e.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" onPress={() => { cerrarSesion(); if (router.canGoBack()) router.back(); else router.replace('/reserva'); }} style={e.salir}><Text style={e.salirTexto}>Cerrar sesión</Text></Pressable>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 14, paddingBottom: 40 },
  grupo: { fontSize: 19, fontWeight: '800', color: color.tinta, marginTop: 10 },
  texto: { fontSize: 16, lineHeight: 24, color: color.tinta },
  lista: { backgroundColor: color.papel, borderRadius: radio, borderWidth: 1, borderColor: color.linea, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 60 },
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  nombre: { fontSize: 17, color: color.tinta },
  detalle: { fontSize: 14, lineHeight: 20, color: color.tenue },
  error: { fontSize: 15, color: '#B3361F' },
  salir: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  salirTexto: { fontSize: 16, fontWeight: '700', color: color.bosque },
});
