import { CABANA_MAXIMA } from '../contenido/bienvenida';
import { enlaceCabana, leerCabana, validarCabana } from '../lib/qr';

it('lee el código impreso y variantes escritas a mano', () => {
  for (let n = 1; n <= CABANA_MAXIMA; n++) expect(leerCabana(enlaceCabana(n))).toBe(n);
  expect(['Cabaña 3', 'CABAÑA-03', 'cabana: 3', ' cabaña #3 '].map(leerCabana)).toEqual([3, 3, 3, 3]);
});

it('rechaza códigos ajenos y números fuera de rango', () => {
  const ajenos = ['', '3', 'https://ejemplo.org/cabana/3', 'cerrohermoso://donar', 'cabaña', 'cabaña 0', `cabaña ${CABANA_MAXIMA + 1}`, 'cabaña 3 gratis', 'WIFI:S:red;;'];
  expect(ajenos.map(leerCabana)).toEqual(ajenos.map(() => null));
  expect([undefined, '-1', '1.5', '../donar'].map(validarCabana)).toEqual([null, null, null, null]);
});
