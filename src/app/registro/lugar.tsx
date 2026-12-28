import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRegistro } from '../../registro/RegistroContexto';
import { Campo, Opciones } from '../../componentes/formulario';
import { Aviso, Boton } from '../../componentes/ui';
import { ESPECIES, type IdEspecie } from '../../especies/catalogo';
import { es } from '../../idioma/es';
import { color } from '../../lib/tema';
import { MapaReserva } from '../../mapa/MapaReserva';
import { type TipoLugar, TIPOS_LUGAR } from '../../mapa/lugares';
import { useUbicacion } from '../../mapa/useUbicacion';

const OPCIONES_ESPECIE = { ...Object.fromEntries(ESPECIES.map((x) => [x.id, es.especies[x.id].nombre])), otra: 'Otra o varias' } as Record<IdEspecie | 'otra', string>;

export default function MarcarLugar() {
  const { guardar: guardarLugar } = useRegistro();
  const { ubicacion, estado, activar } = useUbicacion();
  const mejor = ubicacion;
  const [tipo, setTipo] = useState<TipoLugar>('fauna');
  const [especie, setEspecie] = useState<IdEspecie | 'otra'>('otra');
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { activar(); }, [activar]);

  const sugerido = tipo === 'fauna' && especie !== 'otra' ? es.especies[especie].nombre : TIPOS_LUGAR[tipo];
  const guardar = async () => {
    if (!mejor) return;
    try {
      await guardarLugar({ id: `lugar-${Date.now().toString(36)}`, nombre: nombre.trim() || sugerido, tipo, notas: notas.trim(), ...(tipo === 'fauna' && especie !== 'otra' ? { especie } : {}), punto: mejor.punto, precision: Math.round(mejor.precision), fecha: new Date().toISOString() });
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
        {tipo === 'fauna' ? (
          <>
            <Opciones etiqueta="Especie" opciones={OPCIONES_ESPECIE} valor={especie} onCambio={setEspecie} />
            <Aviso icono="alert-circle-outline" texto="Marca zonas para observar. No marques nidos ni madrigueras: el mapa será público." />
          </>
        ) : null}
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder={sugerido} maxLength={40} />
        <Campo etiqueta="Notas" value={notas} onChangeText={setNotas} multiline maxLength={300} />
        {error ? <Text style={{ color: '#B3361F' }}>{error}</Text> : null}
        {mejor ? <Boton icono="checkmark" texto="Guardar punto" onPress={guardar} /> : null}
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({ cuerpo: { padding: 16, gap: 18 }, texto: { fontSize: 16, lineHeight: 23, color: color.tinta } });
