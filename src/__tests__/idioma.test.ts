import { APARTADOS } from '../contenido/bienvenida';
import { GRUPOS } from '../contenido/secciones';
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
    for (const s of GRUPOS.flatMap((g) => g.secciones)) expect(TEXTOS[codigo].secciones[s.id].titulo).toBeTruthy();
    for (const a of APARTADOS) expect(TEXTOS[codigo].apartados[a.id].puntos.length).toBeGreaterThan(0);
    expect(TEXTOS[codigo].cabana.emergenciaTexto(7)).toMatch(/911.*7/);
  }
});

it('propone el idioma del teléfono, o inglés si no lo tiene', () => {
  expect(idiomaDelTelefono(['de', 'fr', 'es'])).toBe('fr');
  expect(idiomaDelTelefono(['ja', null])).toBe('en');
  expect([esIdioma('pt'), esIdioma('toString'), esIdioma(null)]).toEqual([true, false, false]);
});

it('escribe fechas y tiempos en cada idioma', () => {
  const f = '2026-12-24T18:00:00Z';
  expect(IDIOMAS.map(({ codigo }) => fechaLarga(f, TEXTOS[codigo]))).toEqual(['24 de diciembre de 2026', 'December 24, 2026', '24 décembre 2026', '24 de dezembro de 2026']);
  expect(haceCuanto(f, TEXTOS.pt, Date.parse(f) + 86400000)).toBe('há 1 dia');
});
