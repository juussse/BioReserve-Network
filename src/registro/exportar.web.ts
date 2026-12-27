export async function exportar(nombre: string, contenido: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([contenido], { type: 'application/geo+json' }));
  Object.assign(document.createElement('a'), { href: url, download: nombre }).click();
  URL.revokeObjectURL(url);
}
