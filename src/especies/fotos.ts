import { Directory, File, Paths } from 'expo-file-system';

const carpeta = () => new Directory(Paths.document, 'avistamientos');

/** Copia la foto de la cámara a un lugar que el teléfono no borra. Devuelve el nombre, porque la ruta completa cambia al actualizar la app en iOS. */
export async function guardarFoto(uri: string, id: string): Promise<string> {
  const dir = carpeta();
  dir.create({ intermediates: true, idempotent: true });
  const nombre = `${id}.jpg`;
  await new File(uri).copy(new File(dir, nombre));
  return nombre;
}

export const rutaFoto = (nombre: string) => new File(carpeta(), nombre).uri;

export function borrarFoto(nombre: string): void {
  const f = new File(carpeta(), nombre);
  if (f.exists) f.delete();
}
