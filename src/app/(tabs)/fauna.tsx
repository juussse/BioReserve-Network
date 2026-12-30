import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMensajes } from '../../componentes/Mensajes';
import { Boton, entrada, Filtros, Tocable } from '../../componentes/ui';
import { aCsv, type Avistamiento, deEspecie, especiesVistas } from '../../especies/avistamientos';
import { useAvistamientos } from '../../especies/AvistamientosContexto';
import { buscarEspecie, type Especie, ESPECIES } from '../../especies/catalogo';
import { FotoEspecie } from '../../especies/FotoEspecie';
import { rutaFoto } from '../../especies/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra, radio } from '../../lib/tema';
import { exportar } from '../../registro/exportar';

type Vista = 'especies' | 'cuaderno';

export default function Fauna() {
  const { fauna: t } = useTextos();
  const { top } = useSafeAreaInsets();
  const { vista: pedida } = useLocalSearchParams<{ vista?: string }>();
  const vista: Vista = pedida === 'cuaderno' ? 'cuaderno' : 'especies';

  return (
    <ScrollView contentContainerStyle={[e.pagina, { paddingTop: top + 20 }]}>
      <Text style={e.titulo} accessibilityRole="header">{vista === 'especies' ? t.titulo : t.cuaderno}</Text>
      <Filtros partes opciones={[['especies', t.especies], ['cuaderno', t.cuaderno]]} valor={vista} onCambio={(v) => router.setParams({ vista: v })} />
      <Animated.View key={vista} entering={FadeIn.duration(220)} style={{ gap: 16 }}>
        {vista === 'especies' ? <Catalogo /> : <Cuaderno />}
      </Animated.View>
    </ScrollView>
  );
}

/** Información que viene con la app. */
function Catalogo() {
  const t = useTextos();
  return (
    <View style={e.cuadricula}>
      {ESPECIES.map((x, i) => (
        <Tocable key={x.id} entering={entrada(i)} accessibilityRole="button" onPress={() => router.push({ pathname: '/especie/[id]', params: { id: x.id } })} style={e.tarjeta}>
          <FotoEspecie especie={x} style={e.foto} />
          <View style={{ paddingHorizontal: 4, paddingTop: 8, gap: 1 }}>
            <Text style={e.nombre}>{t.especies[x.id].nombre}</Text>
            <Text style={e.nota}>{t.fauna.uno[x.grupo]}</Text>
          </View>
        </Tocable>
      ))}
      {/* Conserva el ancho de la última tarjeta cuando la fila queda incompleta. */}
      {ESPECIES.length % 2 ? <View style={{ flexBasis: '46%', flexGrow: 1 }} /> : null}
    </View>
  );
}

/** Lo que ha visto esta persona. */
function Cuaderno() {
  const t = useTextos();
  const { lista, registrar } = useAvistamientos();
  const { mostrar } = useMensajes();
  const vistas = especiesVistas(lista);
  const sinId = deEspecie(lista, null);
  const loVi = (x: Especie) => registrar(x.id).then(() => mostrar(t.fauna.guardado), () => mostrar(t.fauna.falla));
  return (
    <>
      <View style={e.avance}>
        <Text style={e.avanceTexto}>{t.fauna.vistas(vistas, ESPECIES.length)}</Text>
        <View style={e.barra}><View style={[e.barraLlena, { width: `${(vistas / ESPECIES.length) * 100}%` }]} /></View>
        <Text style={e.nota}>{t.fauna.marca}</Text>
      </View>
      <View>
        {ESPECIES.map((x) => <Fila key={x.id} especie={x} nombre={t.especies[x.id].nombre} suyos={deEspecie(lista, x.id)} onLoVi={() => loVi(x)} />)}
        {sinId.length ? <Fila nombre={t.fauna.sinId} suyos={sinId} /> : null}
      </View>
      <View style={e.privado}>
        <Ionicons name="lock-closed-outline" size={18} color={color.tenue} />
        <Text style={[e.nota, { flex: 1 }]}>{t.fauna.privado}</Text>
      </View>
      {lista.length ? (
        <View style={{ gap: 8 }}>
          <Boton tipo="contorno" icono="share-outline" texto={t.fauna.compartir} onPress={() => {
            exportar(`avistamientos-${new Date().toISOString().slice(0, 10)}.csv`, aCsv(lista, (id) => buscarEspecie(id)?.cientifico), t.fauna.compartir).catch(() => mostrar(t.fauna.falla));
          }} />
          <Text style={e.nota}>{t.fauna.compartirNota}</Text>
        </View>
      ) : null}
    </>
  );
}

function Fila({ especie, nombre, suyos, onLoVi }: { especie?: Especie; nombre: string; suyos: Avistamiento[]; onLoVi?: () => void }) {
  const { fauna: t } = useTextos();
  const conFoto = suyos.filter((a) => a.foto);
  const resumen = suyos.length ? [t.veces(suyos.length), ...(conFoto.length ? [t.fotos(conFoto.length)] : [])].join(' · ') : t.nunca;
  return (
    <View style={e.fila}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${nombre}. ${resumen}`} onPress={() => router.push({ pathname: '/cuaderno/[id]', params: { id: especie?.id ?? 'sin-id' } })} style={e.filaDatos}>
        <FotoEspecie especie={especie} uri={conFoto[0]?.foto ? rutaFoto(conFoto[0].foto) : undefined} style={[e.miniatura, !suyos.length && { opacity: 0.55 }]} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={e.nombre}>{nombre}</Text>
          <Text style={e.nota}>{resumen}</Text>
        </View>
      </Pressable>
      {onLoVi ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${t.loVi}: ${nombre}`} onPress={onLoVi} hitSlop={6} style={({ pressed }) => [e.loVi, pressed && { backgroundColor: color.salvia }]}>
          <Text style={e.loViTexto}>{t.loVi}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, paddingBottom: 32, gap: 16 },
  titulo: { fontSize: 32, lineHeight: 40, fontFamily: letra.titulo, color: color.bosque },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  tarjeta: { flexBasis: '46%', flexGrow: 1 },
  foto: { height: 164, borderRadius: 12, overflow: 'hidden' },
  miniatura: { width: 72, height: 72, borderRadius: 12, overflow: 'hidden' },
  nombre: { fontSize: 16, lineHeight: 22, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 14, lineHeight: 20, color: color.tenue },
  avance: { padding: 16, gap: 10, backgroundColor: color.hielo, borderRadius: radio },
  avanceTexto: { fontSize: 16, lineHeight: 22, fontFamily: letra.medio, color: color.tinta },
  barra: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: color.cielo },
  barraLlena: { height: 6, borderRadius: 3, backgroundColor: color.hoja },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  filaDatos: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  loVi: { minWidth: 68, minHeight: 40, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: color.cielo },
  loViTexto: { fontSize: 14, fontFamily: letra.medio, color: color.bosque },
  privado: { flexDirection: 'row', gap: 10, alignItems: 'center' },
});
