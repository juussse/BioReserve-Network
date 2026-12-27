import * as SecureStore from 'expo-secure-store';

export const leer = (clave: string) => SecureStore.getItemAsync(clave);
export const guardar = (clave: string, valor: string) => SecureStore.setItemAsync(clave, valor);
export const borrar = (clave: string) => SecureStore.deleteItemAsync(clave);
