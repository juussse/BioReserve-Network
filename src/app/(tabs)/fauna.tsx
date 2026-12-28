import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aviso, Filtros } from '../../componentes/ui';
import { type Avistamiento, deEspecie, especiesVistas } from '../../especies/avistamientos';
import { useAvistamientos } from '../../especies/AvistamientosContexto';
import { type Especie, ESPECIES, type Grupo } from '../../especies/catalogo';
import { FotoEspecie } from '../../especies/FotoEspecie';
import { rutaFoto } from '../../especies/fotos';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra, sombra } from '../../lib/tema';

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
      {vista === 'especies' ? <Catalogo /> : <Cuaderno />}
    </ScrollView>
  );
}

/** Información que viene con la app. */
function Catalogo() {
  const t = useTextos();
  const [grupo, setGrupo] = useState<Grupo | 'todo'>('todo');
  const lista = ESPECIES.filter((x) => grupo === 'todo' || x.grupo === grupo);
  return (
    <>
      <Filtros opciones={[['todo', t.fauna.todo], ['aves', t.fauna.grupos.aves], ['mamiferos', t.fauna.grupos.mamiferos], ['plantas', t.fauna.grupos.plantas]]} valor={grupo} onCambio={setGrupo} />
      <View style={e.cuadricula}>
        {lista.map((x) => (
          <Pressable key={x.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/especie/[id]', params: { id: x.id } })} style={({ pressed }) => [e.tarjeta, pressed && { opacity: 0.85 }]}>
            <FotoEspecie especie={x} style={{ height: 164 }} />
            <View style={{ padding: 12, gap: 2 }}>
              <Text style={e.nombre}>{t.especies[x.id].nombre}</Text>
              <Text style={e.nota}>{t.fauna.uno[x.grupo]}</Text>
            </View>
          </Pressable>
        ))}
        {/* Conserva el ancho de la última tarjeta cuando la fila queda incompleta. */}
        {lista.length % 2 ? <View style={{ flexBasis: '46%', flexGrow: 1 }} /> : null}
      </View>
    </>
  );
}

/** Lo que ha visto esta persona. */
function Cuaderno() {
  const t = useTextos();
  const { lista, registrar } = useAvistamientos();
  const [falla, setFalla] = useState(false);
  const vistas = especiesVistas(lista);
  const sinId = deEspecie(lista, null);
  const loVi = (x: Especie) => registrar(x.id).then(() => setFalla(false), () => setFalla(true));
  return (
    <>
      <View style={e.avance}>
        <Text style={e.avanceTexto}>{t.fauna.vistas(vistas, ESPECIES.length)}</Text>
        <View style={e.barra}><View style={[e.barraLlena, { width: `${(vistas / ESPECIES.length) * 100}%` }]} /></View>
        <Text style={e.nota}>{t.fauna.marca}</Text>
      </View>
      {falla ? <Aviso icono="warning-outline" texto={t.fauna.falla} /> : null}
      <View>
        {ESPECIES.map((x) => <Fila key={x.id} especie={x} nombre={t.especies[x.id].nombre} suyos={deEspecie(lista, x.id)} onLoVi={() => loVi(x)} />)}
        {sinId.length ? <Fila nombre={t.fauna.sinId} suyos={sinId} /> : null}
      </View>
      <View style={e.privado}>
        <Ionicons name="lock-closed-outline" size={18} color={color.tenue} />
        <Text style={[e.nota, { flex: 1 }]}>{t.fauna.privado}</Text>
      </View>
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
        <FotoEspecie especie={especie} uri={conFoto[0]?.foto ? rutaFoto(conFoto[0].foto) : undefined} style={[{ width: 84, height: 84 }, !suyos.length && { opacity: 0.55 }]} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={e.nombre}>{nombre}</Text>
          <Text style={e.nota}>{resumen}</Text>
        </View>
      </Pressable>
      {onLoVi ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${t.loVi}: ${nombre}`} onPress={onLoVi} style={({ pressed }) => [e.loVi, pressed && { backgroundColor: color.cielo }]}>
          <Text style={e.loViTexto}>{t.loVi}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  pagina: { padding: 20, paddingBottom: 32, gap: 16 },
  titulo: { fontSize: 33, lineHeight: 39, fontFamily: letra.medio, color: color.bosque },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  tarjeta: { flexBasis: '46%', flexGrow: 1, backgroundColor: color.papel, ...sombra },
  nombre: { fontSize: 18, lineHeight: 23, fontFamily: letra.medio, color: color.bosque },
  nota: { fontSize: 14, lineHeight: 20, color: color.tenue },
  avance: { padding: 16, gap: 10, backgroundColor: color.papel, ...sombra },
  avanceTexto: { fontSize: 17, lineHeight: 23, fontWeight: '600', color: color.tinta },
  barra: { height: 8, backgroundColor: '#CDEBDF' },
  barraLlena: { height: 8, backgroundColor: color.borde },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: color.linea },
  filaDatos: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  loVi: { minWidth: 74, minHeight: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: color.borde, backgroundColor: color.papel },
  loViTexto: { fontSize: 15, fontWeight: '700', color: color.hoja },
  privado: { flexDirection: 'row', gap: 10, alignItems: 'center' },
});
