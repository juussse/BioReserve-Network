import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { interpretarBienvenida, SIN_VER } from '../bienvenida/BienvenidaContexto';
import { deEspecie, especiesVistas, interpretarAvistamientos } from '../especies/avistamientos';
import { AvistamientosProvider, useAvistamientos } from '../especies/AvistamientosContexto';
import { ESPECIES } from '../especies/catalogo';
import { IDIOMAS, TEXTOS } from '../idioma/IdiomaContexto';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
const mockBorradas: string[] = [];
jest.mock('../especies/fotos', () => ({ guardarFoto: async (_: string, id: string) => `${id}.jpg`, borrarFoto: (n: string) => { mockBorradas.push(n); }, rutaFoto: (n: string) => n }));

let valor: ReturnType<typeof useAvistamientos>;
// eslint-disable-next-line react-hooks/globals -- la prueba lee el contexto desde fuera
const Sonda = () => { valor = useAvistamientos(); return null; };
const abrir = async () => { let r!: ReactTestRenderer; await act(async () => { r = create(<AvistamientosProvider><Sonda /></AvistamientosProvider>); }); return r; };

it('registra con y sin foto, lo conserva al reabrir y borra la foto al quitarlo', async () => {
  const app = await abrir();
  await act(async () => { await valor.registrar('coati'); await valor.registrar('coati', 'file://a.jpg'); await valor.registrar(null, 'file://b.jpg'); });
  expect(deEspecie(valor.lista, 'coati')).toHaveLength(2);
  expect(deEspecie(valor.lista, null)).toHaveLength(1);
  expect(especiesVistas(valor.lista)).toBe(1);
  act(() => app.unmount());

  await abrir();
  expect(valor.lista).toHaveLength(3);
  const conFoto = valor.lista.find((x) => x.especie === 'coati' && x.foto)!;
  await act(async () => { await valor.quitar(conFoto.id); });
  expect(mockBorradas).toEqual([conFoto.foto]);
  expect(interpretarAvistamientos(await AsyncStorage.getItem('avistamientos:v1'))).toHaveLength(2);
});

it('si no hay espacio, avisa y no deja la foto suelta', async () => {
  await abrir();
  const antes = valor.lista.length;
  mockBorradas.length = 0;
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('lleno'));
  await act(async () => { await expect(valor.registrar('loro', 'file://c.jpg')).rejects.toThrow('lleno'); });
  expect(valor.lista).toHaveLength(antes);
  expect(mockBorradas).toHaveLength(1);
});

it('descarta avistamientos dañados', () => {
  expect(interpretarAvistamientos('{roto')).toEqual([]);
  expect(interpretarAvistamientos('[null,{"id":"a","especie":"coati"},{"id":"b","especie":"dragón","fecha":"2026-12-28T10:00:00Z"}]')).toEqual([{ id: 'b', especie: null, fecha: '2026-12-28T10:00:00Z' }]);
});

it('cada especie tiene textos completos o avisa lo que falta', () => {
  for (const { codigo } of IDIOMAS) for (const e of ESPECIES) {
    const x = TEXTOS[codigo].especies[e.id];
    expect(x.nombre && x.resumen).toBeTruthy();
    if (!x.pendiente) expect([e.cientifico, e.familia, x.donde, x.reconocer, x.tamano, x.comida].every(Boolean)).toBe(true);
  }
});

it('recuerda la reserva elegida y los consejos vistos', () => {
  expect(interpretarBienvenida('{"reserva":"cerro-hermoso","consejos":true}')).toEqual({ reserva: 'cerro-hermoso', consejos: true });
  for (const x of [null, '{roto', '{"reserva":"otra"}']) expect(interpretarBienvenida(x)).toEqual(SIN_VER);
});
