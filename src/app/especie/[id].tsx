import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonVolver, FotoSuave } from '../../componentes/Portada';
import { Aviso, Boton, type Icono, Tarjeta } from '../../componentes/ui';
import { deEspecie } from '../../especies/avistamientos';
import { useAvistamientos } from '../../especies/AvistamientosContexto';
import { buscarEspecie } from '../../especies/catalogo';
import { FotoEspecie } from '../../especies/FotoEspecie';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra } from '../../lib/tema';

export default function Ficha() {
  const especie = buscarEspecie(useLocalSearchParams<{ id: string }>().id);
  const t = useTextos();
  const { bottom } = useSafeAreaInsets();
  const { lista, registrar, quitar } = useAvistamientos();
  const [ultimo, setUltimo] = useState<string | null>(null);
  const [falla, setFalla] = useState(false);
  if (!especie) return <><Text style={[e.texto, { padding: 24, marginTop: 120 }]}>{t.ficha.noExiste}</Text><BotonVolver /></>;

  const x = t.especies[especie.id];
  const veces = deEspecie(lista, especie.id).length;
  const datos: [string, string | undefined, boolean?][] = [
    [t.ficha.cientifico, especie.cientifico, true], [t.ficha.familia, especie.familia], [t.ficha.tamano, x.tamano], [t.ficha.comida, x.comida],
    [t.ficha.estado, especie.uicn && t.ficha.uicn[especie.uicn]],
  ];
  const conDato = datos.filter(([, valor]) => valor);
  const loVi = () => registrar(especie.id).then((id) => { setUltimo(id); setFalla(false); }, () => setFalla(true));

  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        {especie.foto ? <FotoSuave foto={especie.foto} alto={350} encuadre={especie.encuadre} /> : <FotoEspecie especie={especie} style={{ height: 250, marginBottom: 20 }} />}
        <View style={e.cuerpo}>
          <View>
            <Text style={e.titulo} accessibilityRole="header">{x.nombre}</Text>
            {especie.cientifico ? <Text style={e.cientifico}>{especie.cientifico}</Text> : <Text style={e.nota}>{t.fauna.uno[especie.grupo]}</Text>}
          </View>
          <Text style={e.texto}>{x.resumen}</Text>
          <Tarjeta style={{ gap: 18 }}>
            {x.donde ? <Dato icono="map-outline" titulo={t.ficha.donde} texto={x.donde} /> : null}
            {x.reconocer ? <Dato icono="eye-outline" titulo={t.ficha.reconocer} texto={x.reconocer} /> : null}
            <Dato icono="leaf-outline" titulo={t.ficha.cuidar} texto={especie.grupo === 'plantas' ? t.ficha.cuidarPlanta : t.ficha.cuidarTexto} />
          </Tarjeta>
          {conDato.length ? (
            <Tarjeta style={{ gap: 0, paddingBottom: 6 }}>
              <Text style={e.subtitulo} accessibilityRole="header">{t.ficha.ciencia}</Text>
              {conDato.map(([nombre, valor, cursiva], i) => (
                <View key={nombre} style={[e.fila, i > 0 && e.linea]}>
                  <Text style={[e.nota, { width: 124 }]}>{nombre}</Text>
                  <Text style={[e.valor, cursiva && { fontStyle: 'italic' }]}>{valor}</Text>
                </View>
              ))}
            </Tarjeta>
          ) : null}
          {x.pendiente ? <Aviso icono="time-outline" texto={`${t.porConfirmar} ${x.pendiente}`} /> : null}
        </View>
      </ScrollView>

      <View style={[e.pie, { paddingBottom: 12 + bottom }]}>
        {falla ? <Text style={e.falla} accessibilityLiveRegion="polite">{t.fauna.falla}</Text> : null}
        {ultimo ? (
          <View style={e.guardado} accessibilityLiveRegion="polite">
            <Text style={[e.nota, { flex: 1, color: color.tinta }]}>{t.fauna.guardado}</Text>
            <Pressable accessibilityRole="button" hitSlop={12} onPress={() => { quitar(ultimo).then(() => setUltimo(null), () => setFalla(true)); }}><Text style={e.enlace}>{t.fauna.deshacer}</Text></Pressable>
          </View>
        ) : veces ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push({ pathname: '/cuaderno/[id]', params: { id: especie.id } })}><Text style={e.enlace}>{t.fauna.veces(veces)}</Text></Pressable>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Boton icono="checkmark" texto={t.fauna.loVi} onPress={loVi} /></View>
          <Pressable accessibilityRole="button" accessibilityLabel={t.fauna.tomarFoto} onPress={() => router.navigate({ pathname: '/camara', params: { modo: 'especies', especie: especie.id } })} style={({ pressed }) => [e.camara, pressed && { backgroundColor: color.salvia }]}>
            <Ionicons name="camera-outline" size={26} color={color.hoja} />
          </Pressable>
        </View>
      </View>
      <BotonVolver />
    </View>
  );
}

function Dato({ icono, titulo, texto }: { icono: Icono; titulo: string; texto: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 14 }}>
      <Ionicons name={icono} size={26} color={color.hoja} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={e.datoTitulo}>{titulo}</Text>
        <Text style={e.explica}>{texto}</Text>
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  titulo: { fontSize: 34, lineHeight: 40, fontFamily: letra.medio, color: color.bosque },
  cientifico: { fontSize: 17, lineHeight: 24, fontStyle: 'italic', color: color.tenue },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
  subtitulo: { fontSize: 20, lineHeight: 25, paddingBottom: 6, fontFamily: letra.medio, color: color.bosque },
  datoTitulo: { fontSize: 18, lineHeight: 23, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 15, lineHeight: 22, color: color.tenue },
  valor: { flexShrink: 1, flexGrow: 1, flexBasis: 0, fontSize: 16, lineHeight: 23, color: color.tinta },
  explica: { fontSize: 16, lineHeight: 23, color: color.tinta },
  fila: { flexDirection: 'row', gap: 12, paddingVertical: 11 },
  linea: { borderTopWidth: 1, borderTopColor: color.linea },
  pie: { paddingHorizontal: 20, paddingTop: 12, gap: 10, backgroundColor: color.papel, boxShadow: '0px -4px 20px rgba(10,61,42,0.06)' },
  guardado: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  enlace: { fontSize: 15, lineHeight: 22, fontWeight: '700', color: color.hoja, textDecorationLine: 'underline' },
  falla: { fontSize: 15, lineHeight: 21, color: '#9A2F22' },
  camara: { width: 56, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: color.borde, backgroundColor: color.hielo },
});
