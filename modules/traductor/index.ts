import { requireOptionalNativeModule } from 'expo';

type Nativo = { traducir(textos: string[], origen: string, destino: string): Promise<string[]> };

/** null en la web y en Expo Go: ahí el contenido se muestra sin traducir. */
const nativo = requireOptionalNativeModule<Nativo>('Traductor');

export const hayTraductor = !!nativo;

/**
 * Traduce varios textos de una vez en el teléfono. La primera vez para cada idioma descarga su
 * modelo (unos 30 MB) y después funciona sin internet.
 */
export function traducir(textos: string[], origen: string, destino: string): Promise<string[]> {
  if (!nativo) return Promise.reject(new Error('Traductor no disponible'));
  return nativo.traducir(textos, origen, destino);
}
