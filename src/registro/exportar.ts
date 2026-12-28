import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function exportar(nombre: string, contenido: string): Promise<void> {
  const archivo = new File(Paths.cache, nombre);
  archivo.create({ overwrite: true });
  await archivo.write(contenido);
  await Sharing.shareAsync(archivo.uri, { mimeType: 'application/geo+json', UTI: 'public.json', dialogTitle: 'Exportar puntos del mapa' });
}
