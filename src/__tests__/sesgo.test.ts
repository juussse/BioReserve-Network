import { distancia, type Punto } from '../mapa/geo';
import { sesgar } from '../mapa/sesgo';

const linea: Punto[] = [[-97.511, 15.967], [-97.509, 15.967]];
const norte = (m: number): Punto => [-97.510, 15.967 + m / 110_574];

it('inclina hacia el sendero sin pegarse a él', () => {
  const p = norte(5);
  const q = sesgar(p, [linea], 5);
  const antes = distancia(p, [-97.510, 15.967]);
  const despues = distancia(q, [-97.510, 15.967]);
  expect(despues).toBeLessThan(antes);
  expect(despues).toBeGreaterThan(0.5);
});

it('no mueve a quien está lejos de todo sendero', () => {
  const p = norte(60);
  expect(sesgar(p, [linea], 5)).toEqual(p);
  expect(sesgar(p, [], 5)).toEqual(p);
});
