import { interpretarVisita, SIN_ELEGIR } from '../visita/VisitaContexto';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

it('recupera la visita guardada', () => {
  expect(interpretarVisita('{"tipo":"huesped","cabana":3}')).toEqual({ tipo: 'huesped', cabana: 3 });
  expect(interpretarVisita('{"tipo":"huesped","cabana":null}')).toEqual({ tipo: 'huesped', cabana: null });
  expect(interpretarVisita('{"tipo":"visita","cabana":3}')).toEqual({ tipo: 'visita', cabana: null });
});

it('vuelve a preguntar si no hay dato o está dañado', () => {
  for (const x of [null, '', '{roto', '[]', '{"tipo":"otro"}']) expect(interpretarVisita(x)).toEqual(SIN_ELEGIR);
  expect(interpretarVisita('{"tipo":"huesped","cabana":999}')).toEqual({ tipo: 'huesped', cabana: null });
});
