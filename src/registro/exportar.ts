import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Tipos de archivo que exporta la app. */
const TIPOS = {
  geojson: { mimeType: 'application/geo+json', UTI: 'public.json' },
  csv: { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' },
} as const;

export async function exportar(nombre: string, contenido: string, titulo = 'Exportar puntos del mapa'): Promise<void> {
  const archivo = new File(Paths.cache, nombre);
  archivo.create({ overwrite: true });
  await archivo.write(contenido);
  await Sharing.shareAsync(archivo.uri, { ...(nombre.endsWith('.csv') ? TIPOS.csv : TIPOS.geojson), dialogTitle: titulo });
}
