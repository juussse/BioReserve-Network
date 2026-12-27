import AsyncStorage from '@react-native-async-storage/async-storage';

import { activarAdministrador, cambiarTemporal, entrar, listarEmpleados, quitarEmpleado, registrarEmpleado, restablecerEmpleado } from '../admin/cuentas';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../admin/secreto', () => {
  const m = new Map<string, string>();
  return { leer: async (k: string) => m.get(k) ?? null, guardar: async (k: string, v: string) => void m.set(k, v), borrar: async (k: string) => void m.delete(k) };
});
const mockClave = 'ABCD-EFGH-JKLM';
jest.mock('../admin/claveInicial', () => ({
  CLAVE_INICIAL: { sal: 'sal', huella: jest.requireActual('crypto').createHash('sha256').update('sal:ABCDEFGHJKLM').digest('hex') },
}));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'sha256' },
  getRandomBytes: (n: number) => new Uint8Array(jest.requireActual('crypto').randomBytes(n)),
  digestStringAsync: async (a: string, s: string) => jest.requireActual('crypto').createHash(a).update(s).digest('hex'),
}));

const admin = 'admin';
const idDe = async (usuario: string) => (await listarEmpleados(admin)).find((x) => x.usuario === usuario)!.id;

beforeEach(async () => {
  await AsyncStorage.clear(); // instalación nueva: también limpia el llavero
  await activarAdministrador(mockClave, 'clave-admin');
});

it('nadie es administrador sin la clave inicial', async () => {
  await AsyncStorage.clear();
  expect(await entrar('admin', 'clave-admin')).toEqual({ ok: false, espera: 0 });
  await expect(activarAdministrador('ZZZZ-ZZZZ-ZZZZ', 'clave-intruso')).rejects.toThrow('no es correcta');
  await expect(registrarEmpleado('admin', 'Uno', 'uno', 'temporal-1')).rejects.toThrow('Solo el administrador');
});

it('la primera entrada con la clave inicial obliga a elegir contraseña', async () => {
  await AsyncStorage.clear();
  expect(await entrar('Admin', mockClave.toLowerCase())).toMatchObject({ ok: true, temporal: true, persona: { rol: 'admin' } });
  await expect(cambiarTemporal('admin', mockClave, mockClave)).rejects.toThrow('distinta');
  await cambiarTemporal('admin', mockClave, 'clave-elegida');
  expect(await entrar('admin', 'clave-elegida')).toMatchObject({ ok: true, temporal: false });
  expect(await entrar('admin', mockClave)).toMatchObject({ ok: false });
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
  expect(await entrar('admin', 'clave-admin')).toMatchObject({ ok: true });
});

it('valida datos y usuarios repetidos', async () => {
  await expect(registrarEmpleado(admin, ' ', 'uno', 'temporal-1')).rejects.toThrow('nombre');
  await expect(registrarEmpleado(admin, 'Uno', 'u n o', 'temporal-1')).rejects.toThrow('usuario');
  await expect(registrarEmpleado(admin, 'Uno', 'uno', 'corta')).rejects.toThrow('8');
  await expect(registrarEmpleado(admin, 'Uno', ' ADMIN ', 'temporal-1')).rejects.toThrow('ya existe');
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

it('bloquea tras cinco fallos', async () => {
  for (let i = 0; i < 5; i++) await entrar('admin', 'equivocada', 1000);
  expect(await entrar('admin', 'clave-admin', 2000)).toEqual({ ok: false, espera: 29 });
  expect(await entrar('admin', 'clave-admin', 40000)).toMatchObject({ ok: true });
});

it('la clave inicial recupera la cuenta y conserva a los empleados', async () => {
  await registrarEmpleado(admin, 'Uno', 'uno', 'temporal-1');
  await activarAdministrador(mockClave, 'clave-nueva');
  expect(await entrar('admin', 'clave-admin')).toMatchObject({ ok: false });
  expect(await entrar('admin', 'clave-nueva')).toMatchObject({ ok: true });
  expect(await listarEmpleados(admin)).toHaveLength(1);
});
