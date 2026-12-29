import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BotonBorrar } from '../../componentes/formulario';
import { Boton } from '../../componentes/ui';
import { color, letra, radio } from '../../lib/tema';
import { aGeoJson, CLASES_ZONA, iconoLugar, TIPOS_LUGAR } from '../../mapa/lugares';
import { PUBLICADOS } from '../../mapa/publicados';
import { exportar } from '../../registro/exportar';
import { useRegistro } from '../../registro/RegistroContexto';

/** Herramienta interna, solo en español. No aparece en la versión para las tiendas. */
export default function Registro() {
  const { lugares, quitar } = useRegistro();
  const [error, setError] = useState('');

  const enviar = async () => {
    setError('');
    const nuevos = new Set(lugares.map((x) => x.id));
    // Una zona marcada aquí reemplaza la aproximada que trae la app (por ejemplo, las cabañas).
    const marcadas = new Set(lugares.flatMap((l) => (l.tipo === 'zona' && l.clase ? [l.clase] : [])));
    try {
      await exportar(`lugares-${new Date().toISOString().slice(0, 10)}.geojson`, aGeoJson([...PUBLICADOS.filter((x) => !nuevos.has(x.id) && !(x.clase && marcadas.has(x.clase))), ...lugares]));
    } catch {
      setError('No se pudo exportar. Intenta de nuevo.');
    }
  };

  return (
    <ScrollView contentContainerStyle={e.pagina}>
      <Boton icono="location" texto="Marcar punto" onPress={() => router.push('/registro/lugar')} />
      <Text style={e.grupo} accessibilityRole="header">En este teléfono</Text>
      {lugares.length ? (
        <>
          <View style={e.lista}>
            {lugares.map((l, i) => (
              <View key={l.id} style={[e.fila, i > 0 && e.linea]}>
                <Ionicons name={iconoLugar(l)} size={22} color={l.tipo === 'riesgo' ? '#B3361F' : color.hoja} />
                <View style={{ flex: 1 }}>
                  <Text style={e.nombre}>{l.nombre}</Text>
                  <Text style={e.detalle}>{l.tipo === 'zona' && l.clase ? `Zona: ${CLASES_ZONA[l.clase]}` : TIPOS_LUGAR[l.tipo]}{l.precision ? `, ±${Math.round(l.precision)} m` : ''}</Text>
                </View>
                <BotonBorrar texto="Quitar" confirmar="Confirmar" onPress={() => { quitar(l.id).catch(() => setError('No se pudo quitar. Intenta de nuevo.')); }} />
              </View>
            ))}
          </View>
          <Boton icono="share-outline" texto="Exportar" onPress={enviar} />
          <Text style={e.detalle}>Exporta antes de desinstalar la app: estos puntos solo están en este teléfono.</Text>
        </>
      ) : <Text style={e.texto}>Aún no hay puntos. Párate en un lugar, por ejemplo los baños, y toca “Marcar punto”.</Text>}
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
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  nombre: { fontSize: 17, color: color.tinta },
  detalle: { fontSize: 14, lineHeight: 20, color: color.tenue },
  error: { fontSize: 15, color: '#9A2F22' },
});
