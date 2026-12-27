import { leerArticulo } from './articulo';
import { BLOG_RSS, MAX_ENTRADAS } from './config';
import { leerRss } from './rss';
import type { Entrada } from './tipos';

async function descargar(url: string, ms = 15000): Promise<string> {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), ms);
  try {
    const r = await fetch(url, { signal: control.signal });
    if (!r.ok) throw new Error(`La página respondió ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Une lo recién leído con lo guardado: conserva los textos ya descargados y las entradas
 * antiguas que el RSS dejó de listar, y quita las que se borraron de la página.
 */
export function unir(nuevas: Entrada[], guardadas: Entrada[]): Entrada[] {
  const previas = new Map(guardadas.map((e) => [e.id, e]));
  const ids = new Set(nuevas.map((e) => e.id));
  const masAntigua = nuevas.at(-1)?.fecha ?? '';
  const conCuerpo = nuevas.map((e) => {
    const p = previas.get(e.id);
    return p?.cuerpo && p.titulo === e.titulo && p.resumen === e.resumen ? { ...e, cuerpo: p.cuerpo } : e;
  });
  const antiguas = guardadas.filter((e) => !ids.has(e.id) && e.fecha < masAntigua);
  return [...conCuerpo, ...antiguas].slice(0, MAX_ENTRADAS);
}

export async function leerBlog(guardadas: Entrada[]): Promise<Entrada[]> {
  const nuevas = leerRss(await descargar(BLOG_RSS));
  if (nuevas.length === 0) throw new Error('El blog llegó vacío');
  return unir(nuevas, guardadas);
}

/** Descarga el texto completo de las entradas que aún no lo tienen, de tres en tres. */
export async function completarTextos(entradas: Entrada[]): Promise<Entrada[]> {
  const resultado = [...entradas];
  const faltan = entradas.flatMap((e, i) => (e.cuerpo ? [] : [i]));
  const trabajador = async () => {
    for (let i = faltan.shift(); i !== undefined; i = faltan.shift()) {
      const e = resultado[i];
      try {
        const cuerpo = leerArticulo(await descargar(e.enlace), e.titulo);
        if (cuerpo.length) resultado[i] = { ...e, cuerpo };
      } catch {
        // Sin conexión o página caída: queda el resumen y se reintenta en la próxima actualización.
      }
    }
  };
  await Promise.all([trabajador(), trabajador(), trabajador()]);
  return resultado;
}
