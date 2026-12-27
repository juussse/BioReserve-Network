import { useBlog } from '../lib/BlogContexto';
import { haceCuanto } from '../lib/texto';
import { Aviso } from './ui';

/** Explica por qué el blog puede no estar al día. No muestra nada si todo está bien. */
export function EstadoBlog() {
  const { entradas, actualizado, conectado, fallo, actualizando, cargando, actualizar } = useBlog();
  if (cargando || actualizando) return null;

  if (!conectado) {
    return (
      <Aviso
        icono="cloud-offline-outline"
        texto={entradas.length && actualizado
          ? `Sin conexión. Lees la copia guardada ${haceCuanto(actualizado)}; se actualizará al volver la señal.`
          : 'Sin conexión. El blog se guardará aquí la primera vez que tengas internet.'}
      />
    );
  }
  if (!fallo) return null;
  return (
    <Aviso
      icono="refresh"
      texto={entradas.length ? 'No se pudo actualizar el blog. Lees la copia guardada.' : 'No se pudo cargar el blog.'}
      accion={{ texto: 'Reintentar', onPress: actualizar }}
    />
  );
}
