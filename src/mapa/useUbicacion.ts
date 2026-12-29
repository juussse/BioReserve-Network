import { useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { useCallback, useRef, useState } from 'react';

import type { Ubicacion } from './MapaReserva';
import { simular } from './simulacion';

export type EstadoGps = 'apagado' | 'buscando' | 'listo' | 'negado' | 'error';

/**
 * Pide el permiso en cuanto se abre el mapa (una sola vez por sesión) y sigue la posición y la
 * brújula solo mientras la pantalla está abierta.
 */
export function useUbicacion() {
  const [activa, setActiva] = useState(false);
  const [estado, setEstado] = useState<EstadoGps>('apagado');
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);
  const [rumbo, setRumbo] = useState<number | null>(null);
  const preguntado = useRef(false);

  const activar = useCallback(async () => {
    preguntado.current = true;
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      setEstado(granted ? 'buscando' : 'negado');
      setActiva(granted);
    } catch {
      setEstado('error');
    }
  }, []);

  useFocusEffect(useCallback(() => {
    if (!activa && !preguntado.current) void activar();
  }, [activa, activar]));

  useFocusEffect(useCallback(() => {
    if (!activa) return;
    let vivo = true;
    const subs: Location.LocationSubscription[] = [];
    const guardar = (s: Location.LocationSubscription) => { if (vivo) subs.push(s); else s.remove(); };
    const falla = () => { if (vivo) setEstado('error'); };
    Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 2, timeInterval: 2000 }, ({ coords }) => {
      if (!vivo) return;
      setUbicacion({ punto: simular([coords.longitude, coords.latitude]), precision: coords.accuracy ?? 50 });
      setEstado('listo');
    }, falla).then(guardar).catch(falla);
    // La brújula es opcional: si el teléfono no la tiene, el punto se muestra sin dirección.
    Location.watchHeadingAsync(({ trueHeading, magHeading }) => {
      if (!vivo) return;
      const r = trueHeading >= 0 ? trueHeading : magHeading;
      // Solo cambia el estado si giró al menos 3°, para no redibujar con cada lectura.
      setRumbo((antes) => (antes === null || Math.abs(((r - antes + 540) % 360) - 180) >= 3 ? r : antes));
    }).then(guardar).catch(() => {});
    return () => { vivo = false; subs.forEach((s) => s.remove()); };
  }, [activa]));

  return { ubicacion: ubicacion ? { ...ubicacion, rumbo } : null, estado, activar };
}
