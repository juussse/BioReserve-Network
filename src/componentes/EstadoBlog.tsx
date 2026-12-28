import { useTextos } from '../idioma/IdiomaContexto';
import { useBlog } from '../lib/BlogContexto';
import { haceCuanto } from '../lib/texto';
import { Aviso } from './ui';

type Blog = ReturnType<typeof useBlog>;
export const hayAviso = ({ cargando, actualizando, conectado, fallo }: Blog) => !cargando && !actualizando && (!conectado || fallo);

/** Explica por qué el blog puede no estar al día. No muestra nada si todo está bien. */
export function EstadoBlog() {
  const blog = useBlog();
  const { entradas, actualizado, conectado, actualizar } = blog;
  const t = useTextos();
  if (!hayAviso(blog)) return null;

  if (!conectado) {
    return (
      <Aviso
        icono="cloud-offline-outline"
        texto={entradas.length && actualizado
          ? t.blog.copia(haceCuanto(actualizado, t))
          : t.blog.vacio}
      />
    );
  }
  return (
    <Aviso
      icono="refresh"
      texto={entradas.length ? t.blog.fallaCopia : t.blog.falla}
      accion={{ texto: t.blog.reintentar, onPress: actualizar }}
    />
  );
}
