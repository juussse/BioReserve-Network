import { useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

import type { Ubicacion } from './MapaReserva';

export type EstadoGps = 'apagado' | 'buscando' | 'listo' | 'negado' | 'error';

/** Sigue la posición solo mientras la pantalla está abierta y la persona la activó. */
export function useUbicacion() {
  const [activa, setActiva] = useState(false);
  const [estado, setEstado] = useState<EstadoGps>('apagado');
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);

  const activar = useCallback(async () => {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    setEstado(granted ? 'buscando' : 'negado');
    setActiva(granted);
  }, []);

  useFocusEffect(useCallback(() => {
    if (!activa) return;
    let vivo = true;
    let sub: Location.LocationSubscription | undefined;
    const falla = () => { if (vivo) setEstado('error'); };
    Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 2, timeInterval: 2000 }, ({ coords }) => {
      if (!vivo) return;
      setUbicacion({ punto: [coords.longitude, coords.latitude], precision: coords.accuracy ?? 50 });
      setEstado('listo');
    }, falla).then((s) => { if (vivo) sub = s; else s.remove(); }).catch(falla);
    return () => { vivo = false; sub?.remove(); };
  }, [activa]));

  return { ubicacion, estado, activar };
}
