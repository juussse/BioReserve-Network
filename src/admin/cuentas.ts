import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { CLAVE_INICIAL } from './claveInicial';
import { borrar, guardar, leer } from './secreto';

/**
 * La app trae una sola cuenta de administrador, `admin`, y solo ella registra empleados. La primera vez en cada
 * teléfono se entra con la clave inicial y se elige una contraseña. Funciona sin internet; las cuentas de
 * empleados no se comparten entre teléfonos.
 */
export type Rol = 'admin' | 'empleado';
export type Persona = { id: string; nombre: string; usuario: string; rol: Rol };
type Cuenta = Persona & { sal: string; huella: string; temporal: boolean; fallos: number; bloqueo: number };
export type Empleado = Persona & { temporal: boolean };

export const LARGO_MINIMO = 8;
export const USUARIO_ADMIN = 'admin';
const ADMIN: Persona = { id: 'admin', nombre: 'Administrador', usuario: USUARIO_ADMIN, rol: 'admin' };
const INDICE = 'cuentas.indice';
const INSTALADA = 'cuentas:instalada';
const clave = (id: string) => `cuenta.${id}`;

export class ErrorCuenta extends Error {}

const hex = (n: number) => [...Crypto.getRandomBytes(n)].map((b) => b.toString(16).padStart(2, '0')).join('');
const cifrar = (sal: string, texto: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${sal}:${texto}`);
const persona = ({ id, nombre, usuario, rol }: Cuenta): Persona => ({ id, nombre, usuario, rol });

export const normalizar = (usuario: string) => usuario.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

async function indice(): Promise<string[]> {
  const ids: string[] = JSON.parse((await leer(INDICE)) ?? '[]');
  // iOS conserva el llavero al desinstalar. En una instalación nueva se empieza de cero.
  if (!(await AsyncStorage.getItem(INSTALADA))) {
    await Promise.all([...ids.map((id) => borrar(clave(id))), borrar(INDICE)]);
    await AsyncStorage.setItem(INSTALADA, '1');
    return [];
  }
  return ids;
}

const cargar = async (id: string): Promise<Cuenta | null> => JSON.parse((await leer(clave(id))) ?? 'null');
const poner = (c: Cuenta) => guardar(clave(c.id), JSON.stringify(c));
const todas = async () => (await Promise.all((await indice()).map(cargar))).filter((c) => c !== null);

function validar(nombre: string, usuario: string, contrasena: string) {
  if (!nombre.trim()) throw new ErrorCuenta('Escribe el nombre.');
  if (!/^[a-z0-9._-]{3,20}$/.test(usuario)) throw new ErrorCuenta('El usuario lleva de 3 a 20 letras o números, sin espacios.');
  validarContrasena(contrasena);
}
function validarContrasena(contrasena: string) {
  if (contrasena.length < LARGO_MINIMO) throw new ErrorCuenta(`La contraseña lleva al menos ${LARGO_MINIMO} caracteres.`);
}

async function agregar(p: Persona, contrasena: string, temporal: boolean): Promise<void> {
  const ids = await indice(); // primero: en una instalación nueva limpia restos anteriores
  const sal = hex(16);
  await poner({ ...p, sal, huella: await cifrar(sal, contrasena), temporal, fallos: 0, bloqueo: 0 });
  await guardar(INDICE, JSON.stringify([...new Set([...ids, p.id])]));
}

/** El rol se lee de lo guardado, no de lo que diga la pantalla. */
async function exigirAdmin(actorId: string) {
  if ((await todas()).find((c) => c.id === actorId)?.rol !== 'admin') throw new ErrorCuenta('Solo el administrador puede hacer esto.');
}
async function empleado(id: string): Promise<Cuenta> {
  const c = await cargar(id);
  if (c?.rol !== 'empleado') throw new ErrorCuenta('Ese empleado ya no existe.');
  return c;
}

const limpiar = (codigo: string) => codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
// La clave tiene 100 bits al azar: no se puede adivinar probando, así que no necesita bloqueo por intentos.
const esClaveInicial = async (codigo: string) => (await cifrar(CLAVE_INICIAL.sal, limpiar(codigo))) === CLAVE_INICIAL.huella;

/** Entra por primera vez en este teléfono o recupera la cuenta: define la contraseña con la clave inicial. */
export async function activarAdministrador(codigo: string, nueva: string): Promise<void> {
  validarContrasena(nueva);
  if (!(await esClaveInicial(codigo))) throw new ErrorCuenta('La clave inicial no es correcta.');
  if (await esClaveInicial(nueva)) throw new ErrorCuenta('Elige una contraseña distinta a la clave inicial.');
  await agregar(ADMIN, nueva, false);
}

export async function registrarEmpleado(actorId: string, nombre: string, usuario: string, contrasena: string): Promise<void> {
  await exigirAdmin(actorId);
  const u = normalizar(usuario);
  validar(nombre, u, contrasena);
  if (u === USUARIO_ADMIN || (await todas()).some((c) => c.usuario === u)) throw new ErrorCuenta('Ese usuario ya existe.');
  await agregar({ id: hex(5), nombre: nombre.trim(), usuario: u, rol: 'empleado' }, contrasena, true);
}

export async function listarEmpleados(actorId: string): Promise<Empleado[]> {
  await exigirAdmin(actorId);
  return (await todas()).filter((c) => c.rol === 'empleado').map((c) => ({ ...persona(c), temporal: c.temporal })).sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export async function restablecerEmpleado(actorId: string, id: string, contrasena: string): Promise<void> {
  await exigirAdmin(actorId);
  validarContrasena(contrasena);
  const c = await empleado(id);
  await poner({ ...c, huella: await cifrar(c.sal, contrasena), temporal: true, fallos: 0, bloqueo: 0 });
}

export async function quitarEmpleado(actorId: string, id: string): Promise<void> {
  await exigirAdmin(actorId);
  await empleado(id);
  await guardar(INDICE, JSON.stringify((await indice()).filter((x) => x !== id)));
  await borrar(clave(id));
}

export type Intento = { ok: true; persona: Persona; temporal: boolean } | { ok: false; espera: number };

/** Después de 5 fallos seguidos hace esperar 30 segundos por intento. */
async function intentar(c: Cuenta | undefined, acierta: (c: Cuenta) => Promise<boolean>, ahora: number): Promise<Intento> {
  if (!c) return { ok: false, espera: 0 };
  if (c.bloqueo > ahora) return { ok: false, espera: Math.ceil((c.bloqueo - ahora) / 1000) };
  const ok = await acierta(c);
  const fallos = ok ? 0 : c.fallos + 1;
  const bloqueo = fallos >= 5 ? ahora + 30000 : 0;
  await poner({ ...c, fallos, bloqueo });
  return ok ? { ok, persona: persona(c), temporal: c.temporal } : { ok, espera: bloqueo ? 30 : 0 };
}

export async function entrar(usuario: string, contrasena: string, ahora = Date.now()): Promise<Intento> {
  const u = normalizar(usuario);
  const c = (await todas()).find((x) => x.usuario === u);
  if (!c && u === USUARIO_ADMIN) return (await esClaveInicial(contrasena)) ? { ok: true, persona: ADMIN, temporal: true } : { ok: false, espera: 0 };
  return intentar(c, async (x) => (await cifrar(x.sal, contrasena)) === x.huella, ahora);
}

/** Reemplaza la contraseña temporal del empleado o, en el administrador, la clave inicial. */
export async function cambiarTemporal(id: string, temporal: string, nueva: string): Promise<void> {
  validarContrasena(nueva);
  if (id === ADMIN.id) return activarAdministrador(temporal, nueva);
  const c = await empleado(id);
  if ((await cifrar(c.sal, temporal)) !== c.huella) throw new ErrorCuenta('La contraseña temporal cambió. Entra de nuevo.');
  if (temporal === nueva) throw new ErrorCuenta('Elige una contraseña distinta a la temporal.');
  await poner({ ...c, huella: await cifrar(c.sal, nueva), temporal: false });
}
