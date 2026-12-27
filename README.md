# Reserva Cerro Hermoso

App de la Reserva Biológica Cerro Hermoso (Oaxaca, México) para iOS y Android. Hecha con Expo y React Native.

## Qué hace

- **Inicio y Blog:** lee las entradas de [bioreservesnetwork.org](https://www.bioreservesnetwork.org/blog) y las guarda en el teléfono.
- **Mapa:** muestra caminos, senderos y la posición con GPS. Funciona sin internet.
- **La reserva:** información y seguridad, incluidas en la app.
- **Donar:** abre PayPal en el navegador.
- **Personal de la reserva:** graba senderos y marca lugares para publicarlos en el mapa.

## Cómo funciona el blog sin conexión

1. Al abrir, muestra de inmediato la copia guardada.
2. Con internet, lee el canal RSS, y luego descarga fotos y textos completos.
3. Sin internet, avisa que lees la copia guardada.
4. Se actualiza sola al volver la señal, o al regresar a la app después de 30 minutos.

La copia conserva hasta 60 entradas. Necesita haberse abierto con internet al menos una vez.

## Registrar senderos

1. En **La reserva**, abre **Personal de la reserva** y entra con tu usuario.
2. Toca **Grabar ruta** y camina con la app abierta y la pantalla encendida.
3. Pausa, termina y pon nombre, dificultad y notas.
4. Marca la entrada, los baños y otros puntos con **Marcar lugar**.
5. Toca **Exportar para la app** y guarda el archivo `.geojson`.
6. Reemplaza `src/contenido/recorridos.json` con ese archivo, ejecuta `npm test` y publica una versión.

El archivo también se abre en Google Earth. No incluye quién grabó cada ruta.

## Administrador y empleados

La app trae una sola cuenta de administrador, con usuario `admin`. Los visitantes no pueden crear cuentas. La primera vez en cada teléfono, el administrador entra con la clave inicial y elige su contraseña.

| Acción | Administrador | Empleado |
| --- | --- | --- |
| Grabar rutas y marcar lugares | Sí | Sí |
| Editar o borrar | Todo | Solo lo suyo |
| Exportar | Todo, listo para publicar | Solo lo suyo |
| Registrar, restablecer o quitar empleados | Sí | No |

- El empleado recibe una contraseña temporal y la cambia al entrar.
- La clave inicial también recupera la cuenta de administrador. El código solo guarda su huella (`src/admin/claveInicial.ts`).
- Si la clave se pierde o se filtra, ejecuta `node scripts/nueva-clave.mjs`, guarda la nueva y publica otra versión. Los teléfonos ya activados conservan su contraseña.
- Las cuentas funcionan sin internet y **no se comparten entre teléfonos**: hay que registrar al empleado en cada teléfono que use. Desinstalar la app borra las cuentas y las rutas sin exportar.

## Mapa base

`src/contenido/mapaBase.json` tiene las líneas con latitud y longitud, y `docs/mapa-base.svg` es el mismo mapa como dibujo.

- Caminos: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL.
- Playa y vegetación: derivadas de [Sentinel-2 cloudless](https://s2maps.eu), de EOX IT Services GmbH (contiene datos Copernicus Sentinel modificados 2016 y 2017), licencia CC BY 4.0.

La playa y la vegetación son aproximadas y de 2016 y 2017. Conserva los créditos que aparecen bajo el mapa.

## Probarla

Requiere Node 22. Instala [Expo Go](https://expo.dev/go) en el teléfono y, en una computadora en la misma red:

```bash
npm install
npx expo start
```

Escanea el código QR con el teléfono. En la versión web, el blog no carga porque el sitio no permite lecturas desde otro dominio.

## Cambiar contenido

| Qué | Dónde |
| --- | --- |
| Textos de la reserva | `src/contenido/secciones.ts` |
| Dirección del blog y de PayPal | `src/lib/config.ts` |
| Senderos y lugares | `src/contenido/recorridos.json` |
| Colores | `src/lib/tema.ts` |

Lo marcado con `pendiente` aparece en la app como "Por confirmar con la reserva". Complétalo antes de publicar.

## Revisar el código

```bash
npm run tipos
npm run lint
npm test
```

## Publicar

Requiere cuentas de Expo, Apple Developer y Google Play. El identificador `org.bioreservesnetwork.cerrohermoso` no se puede cambiar después de publicar.

```bash
npx eas-cli@latest build --profile prueba --platform android   # APK para probar
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform all
```
