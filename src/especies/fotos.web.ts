/** La versión web solo sirve para revisar pantallas: la foto dura lo que la sesión. */
export const guardarFoto = async (uri: string, _id: string): Promise<string> => uri;
export const rutaFoto = (nombre: string) => nombre;
export function borrarFoto(_nombre: string): void {}
