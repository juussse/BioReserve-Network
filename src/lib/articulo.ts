import { limpiar } from './texto';
import type { Bloque } from './tipos';

/** Extrae el texto de la página de una entrada. Devuelve [] si no reconoce el artículo. */
export function leerArticulo(html: string, titulo: string): Bloque[] {
  const articulo = html.match(/<article\b[\s\S]*?<\/article>/i)?.[0];
  if (!articulo) return [];
  const util = articulo.replace(/<(script|style|svg|button|nav)\b[\s\S]*?<\/\1>/gi, '');

  const bloques: Bloque[] = [];
  for (const [, etiqueta, dentro] of util.matchAll(/<(p|h[2-6]|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const texto = limpiar(dentro);
    if (!texto || texto.split(/\s+/).every((p) => p.startsWith('#'))) continue;
    const e = etiqueta.toLowerCase();
    const tipo = e === 'li' ? 'lista' : e[0] === 'h' ? 'titulo' : 'texto';
    // Antes del primer párrafo, los elementos de lista son autor, fecha y tiempo de lectura.
    if (tipo === 'lista' && bloques.length === 0) continue;
    if (bloques.length === 0 && texto === titulo) continue;
    bloques.push({ tipo, texto });
  }
  return bloques;
}
