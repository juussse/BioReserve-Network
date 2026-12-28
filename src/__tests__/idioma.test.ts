import { CONSEJOS, PAGINAS } from '../contenido/secciones';
import { esIdioma, IDIOMAS, idiomaDelTelefono, TEXTOS } from '../idioma/IdiomaContexto';
import { fechaLarga, haceCuanto } from '../lib/texto';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

/** Forma del objeto: claves y largo de cada lista, sin los textos. */
const forma = (x: unknown): unknown =>
  typeof x === 'object' && x ? (Array.isArray(x) ? x.length : Object.fromEntries(Object.entries(x).sort().map(([k, v]) => [k, forma(v)]))) : typeof x;

it('todos los idiomas tienen las mismas secciones, avisos y listas', () => {
  for (const { codigo } of IDIOMAS) expect(forma(TEXTOS[codigo])).toEqual(forma(TEXTOS.es));
});

it('ningún texto está vacío', () => {
  const vacio = /:\s*""|\[\s*""|,""/;
  for (const { codigo } of IDIOMAS) expect(JSON.stringify(TEXTOS[codigo])).not.toMatch(vacio);
});

it('cada sección y apartado tiene su texto', () => {
  for (const { codigo } of IDIOMAS) {
    for (const s of [...Object.values(PAGINAS).flatMap((p) => p.secciones), ...CONSEJOS]) expect(TEXTOS[codigo].secciones[s].titulo).toBeTruthy();
    for (const s of CONSEJOS) expect(TEXTOS[codigo].secciones[s].puntos?.length).toBeGreaterThan(0);
    for (const a of Object.values(TEXTOS[codigo].apartados)) expect(a.puntos.length).toBeGreaterThan(0);
    expect(TEXTOS[codigo].emergencia.texto).toMatch(/911.*BioReserva Cerro Hermoso, Oaxaca/);
  }
});

it('propone el idioma del teléfono, o inglés si no lo tiene', () => {
  const de = (...l: (string | null)[]) => idiomaDelTelefono(l.map((languageCode) => ({ languageCode })));
  expect(de('de', 'fr', 'es')).toBe('fr');
  expect(de('ko', null)).toBe('en');
  expect(de('ja')).toBe('ja');
  expect(de('it')).toBe('it');
  expect([esIdioma('pt'), esIdioma('toString'), esIdioma(null)]).toEqual([true, false, false]);
});

it('distingue chino simplificado y tradicional', () => {
  const zh = (languageScriptCode: string | null, regionCode: string) => idiomaDelTelefono([{ languageCode: 'zh', languageScriptCode, regionCode }]);
  expect([zh('Hans', 'CN'), zh(null, 'CN'), zh('Hans', 'HK')]).toEqual(['zh', 'zh', 'zh']);
  expect([zh('Hant', 'HK'), zh(null, 'HK'), zh('Hant', 'TW')]).toEqual(['yue', 'yue', 'yue']);
  expect(idiomaDelTelefono([{ languageCode: 'yue' }])).toBe('yue');
});

it('escribe fechas y tiempos en cada idioma', () => {
  const f = '2026-12-24T18:00:00Z';
  expect(IDIOMAS.map(({ codigo }) => fechaLarga(f, TEXTOS[codigo]))).toEqual(['24 de diciembre de 2026', 'December 24, 2026', '24 décembre 2026', '24 de dezembro de 2026', '24 dicembre 2026', '2026年12月24日', '2026年12月24日', '2026年12月24日']);
  expect(haceCuanto(f, TEXTOS.pt, Date.parse(f) + 86400000)).toBe('há 1 dia');
});
