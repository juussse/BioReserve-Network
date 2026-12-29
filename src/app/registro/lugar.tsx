import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRegistro } from '../../registro/RegistroContexto';
import { Campo, Opciones } from '../../componentes/formulario';
import { useMensajes } from '../../componentes/Mensajes';
import { Aviso, Boton } from '../../componentes/ui';
import { color } from '../../lib/tema';
import { MapaReserva } from '../../mapa/MapaReserva';
import { type ClaseZona, CLASES_ZONA, codigoDe, type TipoLugar, TIPOS_LUGAR } from '../../mapa/lugares';
import { useUbicacion } from '../../mapa/useUbicacion';
import { useMoverPunto } from '../../registro/useMoverPunto';
import { usePrueba } from '../../mapa/simulacion';
import { AvisoPrueba } from '../../registro/AvisoPrueba';

const AYUDA: Record<TipoLugar, string> = {
  flora: 'Un punto verde chico. De lejos solo dice que es flora; quien se acerque a menos de 40 m ve el nombre y la información.',
  interes: 'Un punto chico con un dato curioso o relevante. De lejos solo dice que es un punto de interés; de cerca muestra la información.',
  zona: 'Un cuadro con símbolo, más grande. Al tocarlo dice qué es. La entrada lleva el logo de la reserva.',
  riesgo: 'No se ve como punto sino como una mancha roja difuminada. Marca varios puntos seguidos, cada 5 a 15 m, para dibujar una franja continua, por ejemplo una orilla.',
};

export default function MarcarLugar() {
  const { lugares, guardar: guardarLugar } = useRegistro();
  const { ubicacion, estado } = useUbicacion();
  const { moviles, onMover } = useMoverPunto();
  const prueba = usePrueba();
  const [tipo, setTipo] = useState<TipoLugar>('flora');
  const [clase, setClase] = useState<ClaseZona>('entrada');
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');
  const { mostrar } = useMensajes();

  const sugerido = tipo === 'zona' ? CLASES_ZONA[clase] : TIPOS_LUGAR[tipo];
  // En las zonas de riesgo se marcan muchos puntos seguidos: el formulario se queda abierto.
  const seguidos = lugares.filter((l) => l.tipo === 'riesgo').length;
  const guardar = async () => {
    if (!ubicacion) return;
    const id = `lugar-${Date.now().toString(36)}`;
    try {
      await guardarLugar({
        id, nombre: nombre.trim() || sugerido, tipo, notas: notas.trim(),
        ...(tipo === 'zona' ? { clase } : {}), punto: ubicacion.punto, precision: Math.round(ubicacion.precision), fecha: new Date().toISOString(),
      });
      if (tipo === 'riesgo') { setError(''); mostrar('Punto de riesgo guardado. Camina unos metros y marca el siguiente.'); }
      else {
        const codigo = codigoDe({ id, tipo });
        if (codigo) mostrar(`Punto guardado con el ID ${codigo}. Usa ese ID para mandar su foto.`);
        if (router.canGoBack()) router.back(); else router.replace('/registro');
      }
    } catch {
      setError('No se pudo guardar. Revisa el espacio del teléfono.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ height: 240 }}><MapaReserva ubicacion={ubicacion} lugares={lugares} moviles={moviles} onMover={onMover} />{prueba ? <AvisoPrueba style={{ position: 'absolute', top: 12, left: 12 }} /> : null}</View>
      <View style={e.cuerpo}>
        {estado === 'negado' ? <Aviso icono="location-outline" texto="La app no tiene permiso de ubicación. Actívalo en los ajustes del teléfono." />
          : <Text style={e.texto}>{ubicacion ? `Párate justo en el lugar. Precisión actual: ±${Math.round(ubicacion.precision)} m.` : 'Buscando señal GPS…'}</Text>}
        <Opciones etiqueta="Tipo" opciones={TIPOS_LUGAR} valor={tipo} onCambio={setTipo} />
        <Text style={e.nota}>{AYUDA[tipo]}</Text>
        {tipo === 'zona' ? <Opciones etiqueta="Qué hay aquí" opciones={CLASES_ZONA} valor={clase} onCambio={setClase} /> : null}
        {tipo !== 'riesgo' ? <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder={sugerido} maxLength={40} /> : null}
        <Campo etiqueta={tipo === 'riesgo' ? 'Qué cuidar (opcional)' : tipo === 'zona' ? 'Notas (opcional)' : 'Información'} value={notas} onChangeText={setNotas} multiline maxLength={500}
          placeholder={tipo === 'flora' ? 'Qué planta es, para qué sirve, algo curioso…' : tipo === 'interes' ? 'El dato curioso o por qué es relevante…' : undefined} />
        {tipo === 'interes' || tipo === 'flora' ? <Aviso icono="alert-circle-outline" texto="El mapa es público: no marques nidos, madrigueras ni plantas que puedan saquear." /> : null}
        {error ? <Text style={{ color: '#B3361F' }}>{error}</Text> : null}
        {ubicacion ? <Boton icono="checkmark" texto={tipo === 'riesgo' ? 'Guardar y marcar el siguiente' : 'Guardar punto'} onPress={guardar} /> : null}
        {tipo === 'riesgo' && seguidos ? <Boton tipo="contorno" texto={`Terminar (${seguidos} puntos de riesgo)`} onPress={() => router.back()} /> : null}
      </View>
    </ScrollView>
  );
}

const e = StyleSheet.create({
  cuerpo: { padding: 16, gap: 18 },
  texto: { fontSize: 16, lineHeight: 23, color: color.tinta },
  nota: { fontSize: 14, lineHeight: 20, color: color.tenue, marginTop: -8 },
});
