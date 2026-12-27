import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  cambiarTemporal, crearAdministrador, entrar, hayAdministrador, listarEmpleados, quitarEmpleado, recuperarAdministrador, registrarEmpleado, restablecerEmpleado,
} from '../admin/cuentas';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../admin/secreto', () => {
  const m = new Map<string, string>();
  return { leer: async (k: string) => m.get(k) ?? null, guardar: async (k: string, v: string) => void m.set(k, v), borrar: async (k: string) => void m.delete(k) };
});
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'sha256' },
  getRandomBytes: (n: number) => new Uint8Array(jest.requireActual('crypto').randomBytes(n)),
  digestStringAsync: async (a: string, s: string) => jest.requireActual('crypto').createHash(a).update(s).digest('hex'),
}));

let admin: string, codigo: string;
const idDe = async (usuario: string) => (await listarEmpleados(admin)).find((x) => x.usuario === usuario)!.id;

beforeEach(async () => {
  await AsyncStorage.clear(); // instalación nueva: también limpia el llavero
  const r = await crearAdministrador('Persona Admin', 'Jefa', 'clave-admin');
  admin = r.persona.id; codigo = r.codigo;
});

it('solo admite un administrador', async () => {
  await expect(crearAdministrador('Otra', 'otra', 'clave-otra')).rejects.toThrow('ya tiene administrador');
});

it('solo el administrador registra, restablece y quita empleados', async () => {
  await registrarEmpleado(admin, 'Uno', 'uno', 'temporal-1');
  const uno = await idDe('uno');
  for (const intruso of [uno, 'inexistente', '']) {
    await expect(registrarEmpleado(intruso, 'Dos', 'dos', 'temporal-2')).rejects.toThrow('Solo el administrador');
    await expect(listarEmpleados(intruso)).rejects.toThrow('Solo el administrador');
    await expect(restablecerEmpleado(intruso, uno, 'temporal-3')).rejects.toThrow('Solo el administrador');
    await expect(quitarEmpleado(intruso, uno)).rejects.toThrow('Solo el administrador');
  }
  expect(await listarEmpleados(admin)).toHaveLength(1);
});

it('el administrador no se puede quitar a sí mismo', async () => {
  await expect(quitarEmpleado(admin, admin)).rejects.toThrow();
  expect(await hayAdministrador()).toBe(true);
});

it('valida datos y usuarios repetidos', async () => {
  await expect(registrarEmpleado(admin, ' ', 'uno', 'temporal-1')).rejects.toThrow('nombre');
  await expect(registrarEmpleado(admin, 'Uno', 'u n o', 'temporal-1')).rejects.toThrow('usuario');
  await expect(registrarEmpleado(admin, 'Uno', 'uno', 'corta')).rejects.toThrow('8');
  await expect(registrarEmpleado(admin, 'Uno', ' JEFA ', 'temporal-1')).rejects.toThrow('ya existe');
});

it('el empleado cambia su contraseña temporal al entrar', async () => {
  await registrarEmpleado(admin, 'Uno', 'uno', 'temporal-1');
  const uno = await idDe('uno');
  expect(await entrar('Uno', 'temporal-1')).toMatchObject({ ok: true, temporal: true, persona: { rol: 'empleado' } });
  await expect(cambiarTemporal(uno, 'temporal-1', 'temporal-1')).rejects.toThrow('distinta');
  await cambiarTemporal(uno, 'temporal-1', 'mi-clave-nueva');
  expect(await entrar('uno', 'temporal-1')).toMatchObject({ ok: false });
  expect(await entrar('uno', 'mi-clave-nueva')).toMatchObject({ ok: true, temporal: false });
});

it('un empleado quitado ya no entra', async () => {
  await registrarEmpleado(admin, 'Uno', 'uno', 'temporal-1');
  await quitarEmpleado(admin, await idDe('uno'));
  expect(await entrar('uno', 'temporal-1')).toEqual({ ok: false, espera: 0 });
});

it('bloquea tras cinco fallos, también con el código', async () => {
  for (let i = 0; i < 5; i++) await entrar('jefa', 'equivocada', 1000);
  expect(await entrar('jefa', 'clave-admin', 2000)).toEqual({ ok: false, espera: 29 });
  expect((await recuperarAdministrador(codigo, 'clave-nueva', 2000)).intento.ok).toBe(false);
  expect(await entrar('jefa', 'clave-admin', 40000)).toMatchObject({ ok: true });
});

it('el código de recuperación sirve una vez', async () => {
  expect(codigo).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const r = await recuperarAdministrador(codigo.toLowerCase(), 'clave-nueva');
  expect(r.intento.ok).toBe(true);
  expect(await entrar('jefa', 'clave-admin')).toMatchObject({ ok: false });
  expect(await entrar('jefa', 'clave-nueva')).toMatchObject({ ok: true });
  expect((await recuperarAdministrador(codigo, 'clave-otra-mas')).intento.ok).toBe(false);
});
