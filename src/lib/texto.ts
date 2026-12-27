const NOMBRES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–',
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', bull: '•', copy: '©',
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', iexcl: '¡', iquest: '¿',
};

function punto(n: number, original: string) {
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : original;
}

export function decodificar(s: string): string {
  return s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (todo, e: string) => {
    if (/^#x/i.test(e)) return punto(parseInt(e.slice(2), 16), todo);
    if (e[0] === '#') return punto(parseInt(e.slice(1), 10), todo);
    return NOMBRES[e] ?? NOMBRES[e.toLowerCase()] ?? todo;
  });
}

/** Quita etiquetas HTML y normaliza espacios; conserva los saltos de línea de <br>. */
export function limpiar(html: string): string {
  const sinEtiquetas = html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
  return decodificar(sinEtiquetas)
    .replace(/[\u200b\ufeff]/g, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function fechaLarga(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

export function haceCuanto(iso: string, ahora = Date.now()): string {
  const min = Math.floor((ahora - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const dias = Math.floor(h / 24);
  return dias === 1 ? 'hace 1 día' : `hace ${dias} días`;
}
