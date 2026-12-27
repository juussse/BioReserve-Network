import { XMLParser } from 'fast-xml-parser';

import { limpiar } from './texto';
import type { Entrada } from './tipos';

type ItemRss = {
  title?: unknown;
  description?: unknown;
  link?: unknown;
  guid?: unknown;
  pubDate?: unknown;
  enclosure?: { url?: string; type?: string };
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseTagValue: false,
  isArray: (nombre) => nombre === 'item',
});

function valor(v: unknown): string {
  if (v && typeof v === 'object' && '#text' in v) return String((v as { '#text': unknown })['#text']);
  return typeof v === 'string' ? v : '';
}

/** Convierte el canal RSS del blog en entradas, de la más nueva a la más antigua. */
export function leerRss(xml: string): Entrada[] {
  const canal = parser.parse(xml)?.rss?.channel;
  if (!canal) throw new Error('La respuesta no es un canal RSS');
  const items: ItemRss[] = canal.item ?? [];

  return items
    .flatMap((item): Entrada[] => {
      const enlace = valor(item.link).trim();
      const titulo = limpiar(valor(item.title));
      const fecha = new Date(valor(item.pubDate));
      if (!enlace.startsWith('https://') || !titulo || Number.isNaN(fecha.getTime())) return [];
      const adjunto = item.enclosure;
      const imagen = adjunto?.type?.startsWith('image') ? adjunto.url?.replace(/^http:/, 'https:') : undefined;
      return [{
        id: valor(item.guid).trim() || enlace,
        titulo,
        resumen: limpiar(valor(item.description)),
        enlace,
        fecha: fecha.toISOString(),
        ...(imagen ? { imagen } : {}),
      }];
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}
