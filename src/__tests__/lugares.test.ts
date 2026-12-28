import { distancia, proyectar, type Punto, UNIDADES_POR_METRO } from '../mapa/geo';
import { aGeoJson, deGeoJson, type Lugar } from '../mapa/lugares';
import { PUBLICADOS } from '../mapa/publicados';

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
    { id: 'l', nombre: 'Baños', tipo: 'banos', notas: '', punto: [-97.51, 15.9671] },
    { id: 'm', nombre: 'Coatíes', tipo: 'fauna', especie: 'coati', notas: 'Temprano', punto: [-97.511, 15.9672] },
  ];
  expect(deGeoJson(JSON.parse(aGeoJson(datos)))).toEqual(datos);
});

it('descarta lo dañado e ignora rutas', () => {
  const punto = { type: 'Point', coordinates: [-97.51, 15.967] };
  expect(deGeoJson({ features: [{ geometry: { type: 'MultiLineString', coordinates: [[[-97, 15], [-97, 16]]] } }, { geometry: null }, {}, { geometry: { type: 'Point', coordinates: ['x', 1] } }] })).toEqual([]);
  expect(deGeoJson({ features: [{ geometry: punto, properties: { tipo: 'toString', especie: 'dragón' } }] })).toEqual([{ id: 'f0', nombre: 'Sin nombre', notas: '', tipo: 'otro', punto: [-97.51, 15.967] }]);
  expect(deGeoJson(null)).toEqual([]);
});

it('lugares.json es válido y cae en la zona', () => {
  expect(PUBLICADOS.length).toBeGreaterThan(0);
  for (const l of PUBLICADOS) expect(distancia(l.punto, BASE)).toBeLessThan(5000);
});
