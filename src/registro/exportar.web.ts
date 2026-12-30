export async function exportar(nombre: string, contenido: string): Promise<void> {
  const tipo = nombre.endsWith('.csv') ? 'text/csv' : 'application/geo+json';
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  Object.assign(document.createElement('a'), { href: url, download: nombre }).click();
  URL.revokeObjectURL(url);
}
