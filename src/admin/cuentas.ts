import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { borrar, guardar, leer } from './secreto';

/**
 * Cuentas de este teléfono. La primera persona que configura el acceso es el administrador, solo hay uno,
 * y solo él registra empleados. Funciona sin internet; las cuentas no se comparten entre teléfonos.
 */
export type Rol = 'admin' | 'empleado';
export type Persona = { id: string; nombre: string; usuario: string; rol: Rol };
type Cuenta = Persona & { sal: string; huella: string; temporal: boolean; recuperacion?: string; fallos: number; bloqueo: number };
export type Empleado = Persona & { temporal: boolean };

export const LARGO_MINIMO = 8;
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

async function agregar(rol: Rol, nombre: string, usuarioCrudo: string, contrasena: string): Promise<Cuenta> {
  const usuario = normalizar(usuarioCrudo);
  validar(nombre, usuario, contrasena);
  if ((await todas()).some((c) => c.usuario === usuario)) throw new ErrorCuenta('Ese usuario ya existe.');
  const sal = hex(16);
  const c: Cuenta = { id: hex(5), nombre: nombre.trim(), usuario, rol, sal, huella: await cifrar(sal, contrasena), temporal: rol === 'empleado', fallos: 0, bloqueo: 0 };
  await poner(c);
  await guardar(INDICE, JSON.stringify([...(await indice()), c.id]));
  return c;
}

/** El rol se lee de lo guardado, no de lo que diga la pantalla. */
async function exigirAdmin(actorId: string) {
  if ((await cargar(actorId))?.rol !== 'admin') throw new ErrorCuenta('Solo el administrador puede hacer esto.');
}
async function empleado(id: string): Promise<Cuenta> {
  const c = await cargar(id);
  if (c?.rol !== 'empleado') throw new ErrorCuenta('Ese empleado ya no existe.');
  return c;
}

export const hayAdministrador = async () => (await todas()).some((c) => c.rol === 'admin');

export async function crearAdministrador(nombre: string, usuario: string, contrasena: string): Promise<{ persona: Persona; codigo: string }> {
  if (await hayAdministrador()) throw new ErrorCuenta('Este teléfono ya tiene administrador.');
  const c = await agregar('admin', nombre, usuario, contrasena);
  return { persona: persona(c), codigo: await nuevoCodigo(c) };
}

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function nuevoCodigo(c: Cuenta): Promise<string> {
  const codigo = [...Crypto.getRandomBytes(12)].map((b) => LETRAS[b % 32]).join('');
  await poner({ ...c, recuperacion: await cifrar(c.sal, codigo) });
  return codigo.replace(/(.{4})(?=.)/g, '$1-');
}

export async function registrarEmpleado(actorId: string, nombre: string, usuario: string, contrasena: string): Promise<void> {
  await exigirAdmin(actorId);
  await agregar('empleado', nombre, usuario, contrasena);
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
  const c = (await todas()).find((x) => x.usuario === normalizar(usuario));
  return intentar(c, async (x) => (await cifrar(x.sal, contrasena)) === x.huella, ahora);
}

/** El empleado reemplaza la contraseña temporal que le dio el administrador. */
export async function cambiarTemporal(id: string, temporal: string, nueva: string): Promise<void> {
  validarContrasena(nueva);
  const c = await empleado(id);
  if ((await cifrar(c.sal, temporal)) !== c.huella) throw new ErrorCuenta('La contraseña temporal cambió. Entra de nuevo.');
  if (temporal === nueva) throw new ErrorCuenta('Elige una contraseña distinta a la temporal.');
  await poner({ ...c, huella: await cifrar(c.sal, nueva), temporal: false });
}

/** Cambia la contraseña del administrador con su código. El código usado deja de servir y entrega otro. */
export async function recuperarAdministrador(codigo: string, nueva: string, ahora = Date.now()): Promise<{ intento: Intento; codigo?: string }> {
  validarContrasena(nueva);
  const limpio = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const admin = (await todas()).find((c) => c.rol === 'admin');
  const intento = await intentar(admin, async (c) => (await cifrar(c.sal, limpio)) === c.recuperacion, ahora);
  if (!intento.ok) return { intento };
  const c = (await cargar(intento.persona.id))!;
  return { intento, codigo: await nuevoCodigo({ ...c, huella: await cifrar(c.sal, nueva) }) };
}
