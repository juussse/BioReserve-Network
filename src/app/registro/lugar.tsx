import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRegistro } from '../../registro/RegistroContexto';
import { Campo, Opciones } from '../../componentes/formulario';
import { Aviso, Boton } from '../../componentes/ui';
import { color } from '../../lib/tema';
import { MapaReserva } from '../../mapa/MapaReserva';
import { type TipoLugar, TIPOS_LUGAR } from '../../mapa/recorridos';
import { useUbicacion } from '../../mapa/useUbicacion';

export default function MarcarLugar() {
  const { guardarLugar } = useRegistro();
  const { ubicacion, estado, activar } = useUbicacion();
  const mejor = ubicacion;
  const [tipo, setTipo] = useState<TipoLugar>('entrada');
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { activar(); }, [activar]);


  const guardar = async () => {
    if (!mejor) return;
    try {
      await guardarLugar({ id: `lugar-${Date.now().toString(36)}`, nombre: nombre.trim() || TIPOS_LUGAR[tipo], tipo, notas: notas.trim(), punto: mejor.punto, precision: Math.round(mejor.precision), fecha: new Date().toISOString() });
      router.back();
    } catch {
      setError('No se pudo guardar. Revisa el espacio del teléfono.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ height: 220 }}><MapaReserva ubicacion={mejor} /></View>
      <View style={e.cuerpo}>
        {estado === 'negado' ? <Aviso icono="location-outline" texto="La app no tiene permiso de ubicación. Actívalo en los ajustes del teléfono." />
          : <Text style={e.texto}>{mejor ? `Párate justo en el lugar. Precisión actual: ±${Math.round(mejor.precision)} m.` : 'Buscando señal GPS…'}</Text>}
        <Opciones etiqueta="Tipo" opciones={TIPOS_LUGAR} valor={tipo} onCambio={setTipo} />
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder={TIPOS_LUGAR[tipo]} maxLength={40} />
        <Campo etiqueta="Notas" value={notas} onChangeText={setNotas} multiline maxLength={300} />
        {error ? <Text style={{ color: '#B3361F' }}>{error}</Text> : null}
        {mejor ? <Boton icono="checkmark" texto="Guardar lugar" onPress={guardar} /> : null}
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({ cuerpo: { padding: 16, gap: 18 }, texto: { fontSize: 16, lineHeight: 23, color: color.tinta } });
