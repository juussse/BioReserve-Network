import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BotonBorrar } from '../../componentes/formulario';
import { Boton } from '../../componentes/ui';
import { color, letra, radio } from '../../lib/tema';
import { CLASES_ZONA, codigoDe, iconoLugar, TIPOS_LUGAR } from '../../mapa/lugares';
import { textoDistancia } from '../../mapa/geo';
import { aGeoJsonTodo, largo } from '../../mapa/senderos';
import { PUBLICADOS } from '../../mapa/publicados';
import { exportar } from '../../registro/exportar';
import { useRegistro } from '../../registro/RegistroContexto';

/** Herramienta interna, solo en español. No aparece en la versión para las tiendas. */
export default function Registro() {
  const { lugares, quitar, senderos, quitarSendero } = useRegistro();
  const [error, setError] = useState('');

  const enviar = async () => {
    setError('');
    const nuevos = new Set(lugares.map((x) => x.id));
    // Una zona marcada aquí reemplaza la aproximada que trae la app (por ejemplo, las cabañas).
    const marcadas = new Set(lugares.flatMap((l) => (l.tipo === 'zona' && l.clase ? [l.clase] : [])));
    try {
      await exportar(`lugares-${new Date().toISOString().slice(0, 10)}.geojson`, aGeoJsonTodo([...PUBLICADOS.filter((x) => !nuevos.has(x.id) && !(x.clase && marcadas.has(x.clase))), ...lugares], senderos));
    } catch {
      setError('No se pudo exportar. Intenta de nuevo.');
    }
  };

  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <Boton icono="location" texto="Marcar punto" onPress={() => router.push('/registro/lugar')} />
      <Boton tipo="tonal" icono="walk-outline" texto="Grabar sendero" onPress={() => router.push('/registro/sendero')} />
      {senderos.length ? (
        <>
          <Text style={e.grupo} accessibilityRole="header">Senderos</Text>
          <View style={e.lista}>
            {senderos.map((s) => (
              <View key={s.id} style={e.fila}>
                <Ionicons name="walk-outline" size={22} color={color.hoja} />
                <View style={{ flex: 1 }}>
                  <Text style={e.nombre}>{s.nombre}</Text>
                  <Text style={e.detalle}>{s.puntos.length} puntos, {textoDistancia(largo(s.puntos))}</Text>
                </View>
                <BotonBorrar texto="Quitar" confirmar="Confirmar" onPress={() => { quitarSendero(s.id).catch(() => setError('No se pudo quitar. Intenta de nuevo.')); }} />
              </View>
            ))}
          </View>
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
});
