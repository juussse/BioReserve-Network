import AsyncStorage from '@react-native-async-storage/async-storage';

import { cargarBlog, guardarBlog } from '../lib/almacen';
import { leerArticulo } from '../lib/articulo';
import { completarTextos, leerBlog, unir } from '../lib/blog';
import { leerRss } from '../lib/rss';
import type { Entrada } from '../lib/tipos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Misma estructura que https://www.bioreservesnetwork.org/blog-feed.xml, con textos de prueba.
const item = (n: number, fecha: string, extra = '') => `<item><title><![CDATA[Entrada ${n} &#38; más]]></title>
<description><![CDATA[Resumen ${n}...]]></description><link>https://ejemplo.org/post/${n}</link>
<guid isPermaLink="false">id${n}</guid><pubDate>${fecha}</pubDate>${extra}<dc:creator><![CDATA[Reserva]]></dc:creator></item>`;
const canal = (items: string) => `<?xml version="1.0" encoding="UTF-8"?><rss xmlns:dc="http://purl.org/dc/elements/1.1/" version="2.0"><channel><title><![CDATA[Blog]]></title>${items}</channel></rss>`;
const foto = '<enclosure url="https://ejemplo.org/a.png?x=1&amp;y=2" length="0" type="image/png"/>';
const video = '<enclosure url="http://ejemplo.org/video" length="0" type="video"/>';
const RSS = canal(item(1, 'Fri, 18 Dec 2026 19:53:13 GMT', video) + item(2, 'Thu, 24 Dec 2026 20:17:09 GMT', foto));

const entrada = (id: string, fecha: string, mas: Partial<Entrada> = {}): Entrada =>
  ({ id, titulo: id, resumen: 'r', enlace: `https://ejemplo.org/${id}`, fecha, ...mas });

describe('RSS', () => {
  it('ordena por fecha, decodifica textos e ignora adjuntos de video', () => {
    const [a, b] = leerRss(RSS);
    expect(a).toEqual({ id: 'id2', titulo: 'Entrada 2 & más', resumen: 'Resumen 2...', enlace: 'https://ejemplo.org/post/2', fecha: '2026-12-24T20:17:09.000Z', imagen: 'https://ejemplo.org/a.png?x=1&y=2' });
    expect(b.imagen).toBeUndefined();
  });
  it('acepta un canal con una sola entrada y rechaza lo que no es RSS', () => {
    expect(leerRss(canal(item(1, 'Fri, 18 Dec 2026 19:53:13 GMT')))).toHaveLength(1);
    expect(() => leerRss('<html><body>Inicia sesión en el wifi</body></html>')).toThrow();
  });
});

describe('artículo', () => {
  it('extrae el texto y omite autor, título repetido, hashtags y entradas recientes', () => {
    const html = `<article><h1>Hola</h1><ul><li>Reserva</li><li>Dec 18</li></ul><p><span>Hola</span></p><h2>Aves</h2><p>Uno&nbsp;<b>dos</b><br>tres</p>
      <ul><li><p>Binoculares</p></li></ul><p><a>#Aves</a> <a>#Oaxaca</a></p><button><p>Compartir</p></button></article><article><p>Otra</p></article>`;
    expect(leerArticulo(html, 'Hola')).toEqual([
      { tipo: 'titulo', texto: 'Aves' }, { tipo: 'texto', texto: 'Uno dos\ntres' }, { tipo: 'lista', texto: 'Binoculares' },
    ]);
    expect(leerArticulo('<div>nada</div>', 'x')).toEqual([]);
  });
});

describe('unir', () => {
  const cuerpo = [{ tipo: 'texto' as const, texto: 'completo' }];
  it('conserva textos y entradas antiguas, y quita las borradas', () => {
    const guardadas = [entrada('b', '2026-05-02', { cuerpo }), entrada('borrada', '2026-05-01T12'), entrada('vieja', '2025-01-01')];
    const r = unir([entrada('c', '2026-06-01'), entrada('b', '2026-05-02'), entrada('a', '2026-05-01')], guardadas);
    expect(r.map((x) => x.id)).toEqual(['c', 'b', 'a', 'vieja']);
    expect(r[1].cuerpo).toEqual(cuerpo);
  });
  it('vuelve a descargar el texto si la entrada cambió', () => {
    expect(unir([entrada('a', '2026', { resumen: 'nuevo' })], [entrada('a', '2026', { cuerpo })])[0].cuerpo).toBeUndefined();
  });
});

describe('sin conexión', () => {
  afterEach(() => jest.restoreAllMocks());
  it('falla sin tocar lo guardado, y la copia se puede leer después', async () => {
    const blog = { entradas: [entrada('a', '2026')], actualizado: '2026-12-27T00:00:00.000Z' };
    await guardarBlog(blog);
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
    await expect(leerBlog(blog.entradas)).rejects.toThrow();
    expect(await completarTextos(blog.entradas)).toEqual(blog.entradas);
    expect(await cargarBlog()).toEqual(blog);
  });
  it('descarta una copia dañada', async () => {
    await AsyncStorage.setItem('blog:v1', '{roto');
    expect(await cargarBlog()).toEqual({ entradas: [], actualizado: null });
  });
});
