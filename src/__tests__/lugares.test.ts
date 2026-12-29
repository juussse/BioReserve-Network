import { distancia, proyectar, type Punto, UNIDADES_POR_METRO } from '../mapa/geo';
import { aGeoJson, codigoDe, deGeoJson, type Lugar } from '../mapa/lugares';
import { PUBLICADOS } from '../mapa/publicados';
import { aGeoJsonTodo, largo } from '../mapa/senderos';

const BASE: Punto = [-97.51, 15.967];
/** Punto a tantos metros al este y al norte de BASE. */
const a = (este: number, norte = 0): Punto => [BASE[0] + este / 107030, BASE[1] + norte / 111195];

it('mide distancias y proyecta a la misma escala', () => {
  expect(distancia(a(0), a(100))).toBeCloseTo(100, 0);
  expect(distancia(a(0), a(0, 100))).toBeCloseTo(100, 0);
  expect((proyectar(a(100)).x - proyectar(a(0)).x) / UNIDADES_POR_METRO).toBeCloseTo(100, 0);
});

it('lo exportado se vuelve a leer igual', () => {
  const datos: Lugar[] = [
    { id: 'l', nombre: 'Baños', tipo: 'zona', clase: 'banos', notas: '', punto: [-97.51, 15.9671] },
    { id: 'm', nombre: 'Ceiba', tipo: 'flora', notas: 'Árbol sagrado maya', punto: [-97.511, 15.9672] },
    { id: 'n', nombre: 'Coatíes', tipo: 'interes', especie: 'coati', notas: 'Temprano', punto: [-97.512, 15.9672] },
    { id: 'o', nombre: 'Orilla', tipo: 'riesgo', notas: '', punto: [-97.513, 15.9672], precision: 4, fecha: '2026-12-28T10:00:00.000Z' },
  ];
  expect(deGeoJson(JSON.parse(aGeoJson(datos)))).toEqual(datos);
});

it('convierte los tipos de la versión anterior', () => {
  const f = (tipo: string) => deGeoJson({ features: [{ geometry: { type: 'Point', coordinates: [-97.51, 15.967] }, properties: { tipo } }] })[0];
  expect(f('banos')).toMatchObject({ tipo: 'zona', clase: 'banos' });
  expect(f('fauna')).toMatchObject({ tipo: 'interes' });
  expect(f('peligro')).toMatchObject({ tipo: 'riesgo' });
  expect(f('zona')).toMatchObject({ tipo: 'zona', clase: 'otro' });
});

it('descarta lo dañado e ignora rutas', () => {
  const punto = { type: 'Point', coordinates: [-97.51, 15.967] };
  expect(deGeoJson({ features: [{ geometry: { type: 'MultiLineString', coordinates: [[[-97, 15], [-97, 16]]] } }, { geometry: null }, {}, { geometry: { type: 'Point', coordinates: ['x', 1] } }] })).toEqual([]);
  expect(deGeoJson({ features: [{ geometry: punto, properties: { tipo: 'toString', especie: 'dragón' } }] })).toEqual([{ id: 'f0', nombre: 'Sin nombre', notas: '', tipo: 'zona', clase: 'otro', punto: [-97.51, 15.967] }]);
  expect(deGeoJson(null)).toEqual([]);
});

it('lugares.json es válido y cae en la zona', () => {
  expect(PUBLICADOS.length).toBeGreaterThan(0);
  for (const l of PUBLICADOS) expect(distancia(l.punto, BASE)).toBeLessThan(5000);
});

it('exporta los senderos como líneas sin mezclarlos con los puntos', () => {
  const sendero = { id: 's', nombre: 'Manglar', puntos: [a(0), a(30), a(30, 40)], precisiones: [4, 5, 6], fecha: '2026-12-28' };
  const datos = JSON.parse(aGeoJsonTodo([{ id: 'l', nombre: 'Baños', tipo: 'zona', clase: 'banos', notas: '', punto: a(0) }], [sendero]));
  const linea = datos.features.find((f: { geometry: { type: string } }) => f.geometry.type === 'LineString');
  expect(linea.properties).toMatchObject({ tipo: 'sendero', nombre: 'Manglar', metros: 70 });
  expect(linea.geometry.coordinates).toHaveLength(3);
  expect(deGeoJson(datos)).toHaveLength(1);
  expect(largo(sendero.puntos)).toBeCloseTo(70, 0);
});

it('da un ID corto y fijo solo a plantas y puntos de interés', () => {
  const f = codigoDe({ id: 'lugar-abc', tipo: 'flora' });
  expect(f).toMatch(/^FL-[0-9A-Z]{4}$/);
  expect(codigoDe({ id: 'lugar-abc', tipo: 'flora' })).toBe(f);
  expect(codigoDe({ id: 'lugar-abd', tipo: 'interes' })).toMatch(/^PI-/);
  expect(codigoDe({ id: 'lugar-abc', tipo: 'zona' })).toBeUndefined();
  expect(JSON.parse(aGeoJson([{ id: 'lugar-abc', nombre: 'Ceiba', tipo: 'flora', notas: '', punto: a(0) }])).features[0].properties.codigo).toBe(f);
});
