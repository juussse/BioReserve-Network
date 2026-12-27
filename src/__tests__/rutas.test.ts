import { crearContrasena, entrar, hayContrasena, olvidarContrasena } from '../admin/acceso';
import { agregar, type Lectura, TRAZO_VACIO } from '../admin/grabador';
import { distancia, largo, proyectar, type Punto, simplificar, UNIDADES_POR_METRO } from '../mapa/geo';
import { PUBLICADOS } from '../mapa/publicados';
import { aGeoJson, deGeoJson, type Recorridos } from '../mapa/recorridos';

jest.mock('../admin/secreto', () => {
  const m = new Map<string, string>();
  return { leer: async (k: string) => m.get(k) ?? null, guardar: async (k: string, v: string) => void m.set(k, v), borrar: async (k: string) => void m.delete(k) };
});
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'sha256' },
  getRandomBytes: (n: number) => new Uint8Array(n).fill(7),
  digestStringAsync: async (a: string, s: string) => jest.requireActual('crypto').createHash(a).update(s).digest('hex'),
}));

const BASE: Punto = [-97.51, 15.967];
/** Punto a tantos metros al este y al norte de BASE. */
const a = (este: number, norte = 0): Punto => [BASE[0] + este / 107030, BASE[1] + norte / 111195];
const lectura = (punto: Punto, s: number, precision = 6): Lectura => ({ punto, t: s * 1000, precision });
const grabar = (l: Lectura[]) => l.reduce(agregar, TRAZO_VACIO);

describe('geometría', () => {
  it('mide distancias y proyecta a la misma escala', () => {
    expect(distancia(a(0), a(100))).toBeCloseTo(100, 0);
    expect(distancia(a(0), a(0, 100))).toBeCloseTo(100, 0);
    const p = proyectar(a(0)), q = proyectar(a(100));
    expect((q.x - p.x) / UNIDADES_POR_METRO).toBeCloseTo(100, 0);
  });
  it('simplifica rectas sin perder las esquinas', () => {
    expect(simplificar([a(0), a(10, 0.5), a(20), a(20, 10), a(20, 20)])).toEqual([a(0), a(20), a(20, 20)]);
  });
});

describe('grabador', () => {
  it('suma la distancia caminada', () => {
    const z = grabar([0, 5, 10, 15, 20].map((m) => lectura(a(m), m)));
    expect(z.metros).toBeCloseTo(20, 0);
    expect(largo(z.tramos)).toBeCloseTo(z.metros, 5);
  });
  it('ignora señal débil, temblor en reposo y saltos', () => {
    const z = grabar([lectura(a(0), 0), lectura(a(1), 5), lectura(a(30), 8, 80), lectura(a(300), 10), lectura(a(6), 12)]);
    expect(z.tramos).toEqual([[a(0), a(6)]]);
  });
  it('abre otro tramo tras una pausa o si el teléfono se durmió', () => {
    const uno = grabar([lectura(a(0), 0), lectura(a(5), 5)]);
    expect(agregar(uno, lectura(a(200), 300)).tramos).toHaveLength(2);
    const pausa = agregar({ ...uno, abrir: true }, lectura(a(50), 20));
    expect(pausa.tramos).toHaveLength(2);
    expect(pausa.metros).toBe(uno.metros);
  });
});

describe('exportación', () => {
  const datos: Recorridos = {
    rutas: [{ id: 'r', nombre: 'Laguna', dificultad: 'media', notas: 'n', tramos: [[[-97.51, 15.967], [-97.511, 15.968]]], metros: 150, segundos: 90, fecha: '2026-12-27' }],
    lugares: [{ id: 'l', nombre: 'Baños', tipo: 'banos', notas: '', punto: [-97.51, 15.9671] }],
  };
  it('lo exportado se vuelve a leer igual', () => {
    expect(deGeoJson(JSON.parse(aGeoJson(datos)))).toEqual(datos);
  });
  it('descarta geometrías dañadas', () => {
    expect(deGeoJson({ features: [{ geometry: { type: 'MultiLineString', coordinates: [[[1]]] } }, { geometry: null }, {}] })).toEqual({ rutas: [], lugares: [] });
    expect(deGeoJson(null)).toEqual({ rutas: [], lugares: [] });
  });
  it('recorridos.json es válido y cae en la zona', () => {
    const p = [...PUBLICADOS.rutas.flatMap((r) => r.tramos.flat()), ...PUBLICADOS.lugares.map((l) => l.punto)];
    expect(p.length).toBeGreaterThan(0);
    for (const x of p) expect(distancia(x, BASE)).toBeLessThan(5000);
  });
});

describe('acceso', () => {
  beforeEach(olvidarContrasena);
  it('acepta solo la contraseña correcta', async () => {
    expect(await hayContrasena()).toBe(false);
    await expect(crearContrasena('corta')).rejects.toThrow();
    await crearContrasena('de-prueba-1');
    await expect(crearContrasena('otra-distinta')).rejects.toThrow();
    expect(await entrar('de-prueba-1')).toEqual({ ok: true });
    expect(await entrar('de-prueba-2')).toEqual({ ok: false, espera: 0 });
  });
  it('bloquea tras cinco fallos y luego vuelve a permitir', async () => {
    await crearContrasena('de-prueba-1');
    for (let i = 0; i < 5; i++) await entrar('mal', 1000);
    expect(await entrar('de-prueba-1', 2000)).toEqual({ ok: false, espera: 29 });
    expect(await entrar('de-prueba-1', 40000)).toEqual({ ok: true });
  });
});
