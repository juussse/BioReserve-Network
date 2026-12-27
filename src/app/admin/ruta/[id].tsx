import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAdmin } from '../../../admin/AdminContexto';
import { BotonBorrar, Campo, Opciones } from '../../../componentes/formulario';
import { Boton } from '../../../componentes/ui';
import { color } from '../../../lib/tema';
import { textoDistancia, textoTiempo } from '../../../mapa/geo';
import { type MandoMapa, MapaReserva } from '../../../mapa/MapaReserva';
import { DIFICULTADES, type Ruta } from '../../../mapa/recorridos';

export default function PantallaRuta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { datos, puede } = useAdmin();
  const ruta = datos.rutas.find((r) => r.id === id);
  if (ruta && !puede(ruta)) return <Text style={[e.texto, { padding: 24 }]}>Se guardó a nombre de {ruta.autor?.nombre ?? 'otra persona'}. Solo esa persona o el administrador puede cambiarla.</Text>;
  return ruta ? <Editor key={ruta.id} ruta={ruta} /> : null;
}

function Editor({ ruta }: { ruta: Ruta }) {
  const { guardarRuta, quitar } = useAdmin();
  const [nombre, setNombre] = useState(ruta.nombre);
  const [dificultad, setDificultad] = useState(ruta.dificultad);
  const [notas, setNotas] = useState(ruta.notas);
  const [error, setError] = useState('');
  const mapa = useRef<MandoMapa>(null);

  useEffect(() => { const t = setTimeout(() => mapa.current?.encuadrar(ruta.tramos), 350); return () => clearTimeout(t); }, [ruta]);

  const guardar = async () => {
    try {
      await guardarRuta({ ...ruta, nombre: nombre.trim() || ruta.nombre, dificultad, notas: notas.trim() });
      router.back();
    } catch {
      setError('No se pudo guardar. Revisa el espacio del teléfono.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ height: 260 }}><MapaReserva mando={mapa} rutas={[ruta]} elegida={ruta.id} /></View>
      <View style={e.cuerpo}>
        <Text style={e.texto}>{textoDistancia(ruta.metros)} en {textoTiempo(ruta.segundos)}</Text>
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} maxLength={40} />
        <Opciones etiqueta="Dificultad" opciones={DIFICULTADES} valor={dificultad} onCambio={setDificultad} />
        <Campo etiqueta="Notas para visitantes" value={notas} onChangeText={setNotas} multiline maxLength={300} />
        {error ? <Text style={{ color: '#B3361F' }}>{error}</Text> : null}
        <Boton icono="checkmark" texto="Guardar" onPress={guardar} />
        <BotonBorrar texto="Borrar ruta" confirmar="Sí, borrar esta ruta" onPress={async () => { router.back(); await quitar(ruta.id); }} />
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({ cuerpo: { padding: 16, gap: 18 }, texto: { fontSize: 17, fontWeight: '700', color: color.bosque } });
