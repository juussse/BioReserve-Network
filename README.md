# Reserva Cerro Hermoso

App de la Reserva Biológica Cerro Hermoso (Oaxaca, México) para iOS y Android. Hecha con Expo y React Native.

## Qué hace

- **Inicio y Blog:** lee las entradas de [bioreservesnetwork.org](https://www.bioreservesnetwork.org/blog) y las guarda en el teléfono.
- **Mapa:** ilustración de la reserva con zoom. Aún no muestra la ubicación.
- **La reserva:** información y seguridad, incluidas en la app.
- **Donar:** abre PayPal en el navegador.

## Cómo funciona el blog sin conexión

1. Al abrir, muestra de inmediato la copia guardada.
2. Con internet, lee el canal RSS, y luego descarga fotos y textos completos.
3. Sin internet, avisa que lees la copia guardada.
4. Se actualiza sola al volver la señal, o al regresar a la app después de 30 minutos.

La copia conserva hasta 60 entradas. Necesita haberse abierto con internet al menos una vez.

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
