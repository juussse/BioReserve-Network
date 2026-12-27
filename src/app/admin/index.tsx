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
import { aGeoJson, type Autor, DIFICULTADES, TIPOS_LUGAR } from '../../mapa/recorridos';

export default function Administracion() {
  const { sesion, datos, fase, cerrarSesion, quitar, puede } = useAdmin();
  const [error, setError] = useState('');
  if (!sesion) return <Acceso />;
  const admin = sesion.rol === 'admin';
  const vacio = !datos.rutas.length && !datos.lugares.length;
  const mios = { rutas: datos.rutas.filter(puede), lugares: datos.lugares.filter(puede) };
  const autor = (x: { autor?: Autor }) => (x.autor && x.autor.id !== sesion.id ? `, por ${x.autor.nombre}` : '');

  const enviar = async () => {
    setError('');
    const fecha = new Date().toISOString().slice(0, 10);
    if (!admin) {
      try { await exportar(`recorridos-${sesion.usuario}-${fecha}.geojson`, aGeoJson(mios)); } catch { setError('No se pudo exportar. Intenta de nuevo.'); }
      return;
    }
    const nuevos = new Set([...datos.rutas, ...datos.lugares].map((x) => x.id));
    // Al registrar una entrada real, sale la ubicación aproximada que trae la app.
    const hayEntrada = datos.lugares.some((l) => l.tipo === 'entrada');
    const queda = (x: { id: string }) => !nuevos.has(x.id) && !(hayEntrada && x.id === 'reserva');
    try {
      await exportar(`recorridos-${fecha}.geojson`, aGeoJson({
        rutas: [...PUBLICADOS.rutas.filter(queda), ...datos.rutas], lugares: [...PUBLICADOS.lugares.filter(queda), ...datos.lugares],
      }));
    } catch {
      setError('No se pudo exportar. Intenta de nuevo.');
    }
  };

  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <View>
        <Text style={e.persona}>{sesion.nombre}</Text>
        <Text style={e.detalle}>{admin ? 'Administrador' : 'Empleado'}</Text>
      </View>
      {fase === 'inactiva' ? null : (
        <Aviso icono="walk" texto={fase === 'grabando' ? 'Hay una ruta grabándose.' : 'Tienes un recorrido sin terminar.'} accion={{ texto: 'Abrir', onPress: () => router.push('/admin/grabar') }} />
      )}
      <Boton icono="walk" texto="Grabar ruta" onPress={() => router.push('/admin/grabar')} />
      <Boton icono="location" texto="Marcar lugar" onPress={() => router.push('/admin/lugar')} />
      {admin ? <Boton icono="people" texto="Empleados" onPress={() => router.push('/admin/empleados')} /> : null}

      <Text style={e.grupo} accessibilityRole="header">En este teléfono</Text>
      {vacio ? <Text style={e.texto}>Aún no hay rutas ni lugares. Camina un sendero con “Grabar ruta” para registrar el primero.</Text> : (
        <View style={e.lista}>
          {datos.rutas.map((r, i) => (
            <Pressable key={r.id} accessibilityRole="button" disabled={!puede(r)} onPress={() => router.push({ pathname: '/admin/ruta/[id]', params: { id: r.id } })} style={[e.fila, i > 0 && e.linea]}>
              <Ionicons name="walk" size={22} color={color.hoja} />
              <View style={{ flex: 1 }}>
                <Text style={e.nombre}>{r.nombre}</Text>
                <Text style={e.detalle}>{textoDistancia(r.metros)}, {DIFICULTADES[r.dificultad].toLowerCase()}{autor(r)}</Text>
              </View>
              {puede(r) ? <Ionicons name="chevron-forward" size={18} color={color.tenue} /> : null}
            </Pressable>
          ))}
          {datos.lugares.map((l, i) => (
            <View key={l.id} style={[e.fila, (i > 0 || datos.rutas.length > 0) && e.linea]}>
              <Ionicons name="location" size={22} color={color.hoja} />
              <View style={{ flex: 1 }}>
                <Text style={e.nombre}>{l.nombre}</Text>
                <Text style={e.detalle}>{TIPOS_LUGAR[l.tipo]}{l.precision ? `, ±${Math.round(l.precision)} m` : ''}{autor(l)}</Text>
              </View>
              {puede(l) ? <BotonBorrar texto="Quitar" confirmar="Confirmar" onPress={() => quitar(l.id)} /> : null}
            </View>
          ))}
        </View>
      )}
      {!mios.rutas.length && !mios.lugares.length ? null : (
        <>
          <Boton tipo="donar" icono="share-outline" texto={admin ? 'Exportar para la app' : 'Exportar mis registros'} onPress={enviar} />
          <Text style={e.detalle}>{admin ? 'El archivo reúne lo publicado y lo nuevo de este teléfono. Las rutas serán visibles para todos cuando se agregue a la app y se publique una versión.' : 'Envía el archivo al administrador. Él decide qué se publica.'}</Text>
        </>
      )}
      {error ? <Text style={e.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" onPress={() => { cerrarSesion(); if (router.canGoBack()) router.back(); else router.replace('/reserva'); }} style={e.salir}><Text style={e.salirTexto}>Cerrar sesión</Text></Pressable>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 16, gap: 14, paddingBottom: 40 },
  persona: { fontSize: 22, fontWeight: '800', color: color.bosque },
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
