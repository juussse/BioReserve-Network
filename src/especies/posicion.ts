import * as Location from 'expo-location';

import type { Punto } from '../mapa/geo';

/** Dónde se hizo un avistamiento: [longitud, latitud] y precisión del GPS en metros. */
export type Lugar = { punto: Punto; precision?: number };

/** Lecturas de hace menos de esto sirven tal cual (la persona no se ha movido mucho). */
const VIGENCIA_MS = 2 * 60 * 1000;
const ESPERA_MS = 6000;

const redondear = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * Posición para guardar con un avistamiento. Nunca hace fallar el registro: si no hay permiso, no hay
 * señal o tarda demasiado, devuelve null y el avistamiento se guarda sin lugar. Pide el permiso solo si
 * la persona aún no lo ha contestado.
 */
export async function posicionParaAvistamiento(): Promise<Lugar | null> {
  try {
    let permiso = await Location.getForegroundPermissionsAsync();
    if (!permiso.granted && permiso.canAskAgain && permiso.status === Location.PermissionStatus.UNDETERMINED) {
      permiso = await Location.requestForegroundPermissionsAsync();
    }
    if (!permiso.granted) return null;
    const reciente = await Location.getLastKnownPositionAsync({ maxAge: VIGENCIA_MS, requiredAccuracy: 100 });
    const lectura = reciente ?? await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<null>((ok) => setTimeout(() => ok(null), ESPERA_MS)),
    ]);
    if (!lectura) return null;
    const { longitude, latitude, accuracy } = lectura.coords;
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;
    return { punto: [redondear(longitude), redondear(latitude)], ...(accuracy != null ? { precision: Math.round(accuracy) } : {}) };
  } catch {
    return null;
  }
}
