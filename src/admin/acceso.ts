import * as Crypto from 'expo-crypto';

import { borrar, guardar, leer } from './secreto';

/**
 * Acceso de administrador en este teléfono. Funciona sin internet y protege las grabaciones locales;
 * no es una cuenta compartida: cada teléfono crea su propia contraseña.
 */
const CLAVE = 'admin.v1';
export const LARGO_MINIMO = 8;

type Guardado = { sal: string; huella: string; fallos: number; bloqueo: number };

const huella = (sal: string, contrasena: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${sal}:${contrasena}`);
const cargar = async (): Promise<Guardado | null> => JSON.parse((await leer(CLAVE)) ?? 'null');

export const hayContrasena = async () => (await cargar()) !== null;

export async function crearContrasena(contrasena: string): Promise<void> {
  if (contrasena.length < LARGO_MINIMO) throw new Error('Contraseña muy corta');
  if (await hayContrasena()) throw new Error('Ya existe una contraseña');
  const sal = [...Crypto.getRandomBytes(16)].map((b) => b.toString(16).padStart(2, '0')).join('');
  await guardar(CLAVE, JSON.stringify({ sal, huella: await huella(sal, contrasena), fallos: 0, bloqueo: 0 }));
}

export type Intento = { ok: true } | { ok: false; espera: number };

/** Después de 5 fallos hace esperar 30 segundos por intento. */
export async function entrar(contrasena: string, ahora = Date.now()): Promise<Intento> {
  const g = await cargar();
  if (!g) return { ok: false, espera: 0 };
  if (g.bloqueo > ahora) return { ok: false, espera: Math.ceil((g.bloqueo - ahora) / 1000) };
  const ok = (await huella(g.sal, contrasena)) === g.huella;
  const fallos = ok ? 0 : g.fallos + 1;
  const bloqueo = fallos >= 5 ? ahora + 30000 : 0;
  await guardar(CLAVE, JSON.stringify({ ...g, fallos, bloqueo }));
  return ok ? { ok } : { ok, espera: bloqueo ? 30 : 0 };
}

export const olvidarContrasena = () => borrar(CLAVE);
