import AsyncStorage from '@react-native-async-storage/async-storage';

import type { BlogGuardado } from './tipos';

const CLAVE = 'blog:v1';

export async function cargarBlog(): Promise<BlogGuardado> {
  try {
    const datos = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? 'null');
    if (Array.isArray(datos?.entradas)) return datos;
  } catch {
    // Copia dañada: se descarta y se vuelve a descargar.
  }
  return { entradas: [], actualizado: null };
}

export async function guardarBlog(blog: BlogGuardado): Promise<void> {
  try {
    await AsyncStorage.setItem(CLAVE, JSON.stringify(blog));
  } catch {
    // Sin espacio en el teléfono: el blog sigue visible durante esta sesión.
  }
}
