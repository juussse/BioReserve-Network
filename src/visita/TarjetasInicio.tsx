import Ionicons from '@expo/vector-icons/Ionicons';
import { type Href, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Icono } from '../componentes/ui';
import { useTextos } from '../idioma/IdiomaContexto';
import { color, letra, radio } from '../lib/tema';
import { useVisita } from './VisitaContexto';

/** Huésped: su cabaña. Visitante: accesos para recorrer la reserva. */
export function TarjetasInicio() {
  const t = useTextos();
  const { tipo, cabana } = useVisita();

  if (tipo === 'huesped') {
    return (
      <Pressable accessibilityRole="button" onPress={() => (cabana ? router.push({ pathname: '/cabana/[numero]', params: { numero: String(cabana) } }) : router.navigate('/camara'))} style={({ pressed }) => [e.cabana, pressed && { opacity: 0.85 }]}>
        <Ionicons name={cabana ? 'bed-outline' : 'qr-code-outline'} size={30} color={color.bosque} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={e.titulo}>{cabana ? `${t.cabana.nombre} ${cabana}` : t.visita.leerQr}</Text>
          <Text style={e.nota}>{cabana ? t.visita.verInstrucciones : t.visita.leerQrNota}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={color.bosque} />
      </Pressable>
    );
  }

  const accesos: { icono: Icono; texto: string; destino: Href }[] = [
    { icono: 'map-outline', texto: t.pestanas.mapa, destino: '/mapa' },
    { icono: 'walk-outline', texto: t.secciones.senderos.titulo, destino: '/seccion/senderos' },
    { icono: 'binoculars-outline', texto: t.secciones.aves.titulo, destino: '/seccion/aves' },
  ];
  return (
    <View style={e.accesos}>
      {accesos.map((a) => (
        <Pressable key={a.texto} accessibilityRole="button" onPress={() => router.navigate(a.destino)} style={({ pressed }) => [e.acceso, pressed && { backgroundColor: color.salvia }]}>
          <Ionicons name={a.icono} size={26} color={color.hoja} />
          <Text style={e.accesoTexto}>{a.texto}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const e = StyleSheet.create({
  cabana: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, marginBottom: 12, borderRadius: radio, backgroundColor: color.cielo },
  titulo: { fontSize: 20, fontFamily: letra.titulo, color: color.bosque },
  nota: { fontSize: 15, lineHeight: 21, color: color.bosque },
  accesos: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  acceso: { flex: 1, minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 6, borderRadius: radio, borderWidth: 1, borderColor: color.linea, backgroundColor: color.papel },
  accesoTexto: { fontSize: 14, lineHeight: 18, fontWeight: '600', textAlign: 'center', color: color.tinta },
});
