import { useCallback, useMemo } from 'react';

import { useMensajes } from '../componentes/Mensajes';
import type { Punto } from '../mapa/geo';
import { useRegistro } from './RegistroContexto';

/** Lo que necesita un mapa para que los puntos marcados en este teléfono se puedan arrastrar. */
export function useMoverPunto() {
  const { lugares, guardar } = useRegistro();
  const { mostrar } = useMensajes();
  const moviles = useMemo(() => new Set(lugares.map((l) => l.id)), [lugares]);
  const onMover = useCallback((id: string, punto: Punto) => {
    const l = lugares.find((x) => x.id === id);
    if (!l) return;
    guardar({ ...l, punto, ajustado: true }).then(() => mostrar('Punto movido.')).catch(() => mostrar('No se pudo mover el punto.'));
  }, [lugares, guardar, mostrar]);
  return { moviles, onMover };
}
