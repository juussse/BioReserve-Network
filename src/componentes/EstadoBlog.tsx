import { useTextos } from '../idioma/IdiomaContexto';
import { useBlog } from '../lib/BlogContexto';
import { haceCuanto } from '../lib/texto';
import { Aviso } from './ui';

/** Explica por qué el blog puede no estar al día. No muestra nada si todo está bien. */
export function EstadoBlog() {
  const { entradas, actualizado, conectado, fallo, actualizando, cargando, actualizar } = useBlog();
  const t = useTextos();
  if (cargando || actualizando) return null;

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
  if (!fallo) return null;
  return (
    <Aviso
      icono="refresh"
      texto={entradas.length ? t.blog.fallaCopia : t.blog.falla}
      accion={{ texto: t.blog.reintentar, onPress: actualizar }}
    />
  );
}
