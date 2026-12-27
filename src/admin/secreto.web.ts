import AsyncStorage from '@react-native-async-storage/async-storage';

// Solo para la vista previa web, que no tiene almacenamiento cifrado.
export const leer = (clave: string) => AsyncStorage.getItem(clave);
export const guardar = (clave: string, valor: string) => AsyncStorage.setItem(clave, valor);
export const borrar = (clave: string) => AsyncStorage.removeItem(clave);
