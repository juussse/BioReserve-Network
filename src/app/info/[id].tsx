import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BotonVolver, FotoSuave } from '../../componentes/Portada';
import { Aparece, Aviso, Punto } from '../../componentes/ui';
import { esPagina, PAGINAS } from '../../contenido/secciones';
import { useTextos } from '../../idioma/IdiomaContexto';
import { color, letra } from '../../lib/tema';

/** Quiénes somos, o Comunidad: varias secciones en una sola página. */
export default function Informacion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTextos();
  if (!esPagina(id)) return <><Text style={[e.texto, { padding: 24, marginTop: 100 }]}>{t.seccionNoExiste}</Text><BotonVolver /></>;
  const pagina = PAGINAS[id];
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <FotoSuave foto={pagina.foto} alto={300} />
        <View style={e.cuerpo}>
          <Aparece><Text style={e.titulo} accessibilityRole="header">{t.grupos[id]}</Text></Aparece>
          {pagina.secciones.map((s, i) => {
            const x = t.secciones[s];
            return (
              <Aparece key={s} i={i + 1} style={{ gap: 10 }}>
                <Text style={e.subtitulo} accessibilityRole="header">{x.titulo}</Text>
                {x.parrafos?.map((p) => <Text key={p} style={e.texto}>{p}</Text>)}
                {x.puntos?.map((p) => <Punto key={p} texto={p} />)}
                {x.pendiente ? <Aviso icono="time-outline" texto={`${t.porConfirmar} ${x.pendiente}`} /> : null}
              </Aparece>
            );
          })}
        </View>
      </ScrollView>
      <BotonVolver />
    </View>
  );
}

const e = StyleSheet.create({
  cuerpo: { paddingHorizontal: 20, gap: 22 },
  titulo: { fontSize: 34, lineHeight: 40, fontFamily: letra.titulo, color: color.bosque },
  subtitulo: { fontSize: 20, lineHeight: 25, fontFamily: letra.medio, color: color.bosque },
  texto: { fontSize: 17, lineHeight: 26, color: color.tinta },
});
