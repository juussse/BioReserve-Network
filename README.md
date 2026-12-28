# Reserva Cerro Hermoso

App de la Reserva Biológica Cerro Hermoso (Oaxaca, México) para iOS y Android. Hecha con Expo y React Native.

## Qué hace

- **Inicio y Blog:** lee las entradas de [bioreservesnetwork.org](https://www.bioreservesnetwork.org/blog) y las guarda en el teléfono.
- **Mapa:** muestra caminos, senderos y la posición con GPS. Funciona sin internet.
- **Cámara:** lee el QR de cada cabaña y toma fotos para reconocer especies. El modelo aún no está incluido.
- **La reserva:** información y seguridad, incluidas en la app.
- **Donar:** abre PayPal en el navegador.
- **Registrar rutas:** herramienta interna para grabar senderos y marcar lugares. No aparece en la versión para las tiendas.

## Cómo funciona el blog sin conexión

1. Al abrir, muestra de inmediato la copia guardada.
2. Con internet, lee el canal RSS, y luego descarga fotos y textos completos.
3. Sin internet, avisa que lees la copia guardada.
4. Se actualiza sola al volver la señal, o al regresar a la app después de 30 minutos.

La copia conserva hasta 60 entradas. Necesita haberse abierto con internet al menos una vez.

## Registrar senderos

1. En **La reserva**, abre **Registrar rutas**.
2. Toca **Grabar ruta** y camina con la app abierta y la pantalla encendida.
3. Pausa, termina y pon nombre, dificultad y notas.
4. Marca la entrada, los baños y otros puntos con **Marcar lugar**.
5. Toca **Exportar** y guarda el archivo `.geojson`.
6. Reemplaza `src/contenido/recorridos.json` con ese archivo, ejecuta `npm test` y publica una versión.

El archivo también se abre en Google Earth. 

El perfil `production` de `eas.json` apaga esta herramienta con `EXPO_PUBLIC_REGISTRO=no`. El perfil `prueba` la conserva. Quien compile de otra forma debe definir esa variable.

## Códigos QR de las cabañas

Cada código contiene `cerrohermoso://cabana/NÚMERO`. Al leerlo se abre la bienvenida, sin internet. También funciona desde la cámara normal del teléfono si la app está instalada. Los textos están en `src/idioma/` y el número máximo de cabañas en `src/contenido/bienvenida.ts`.

## Reconocimiento de especies

El modelo debe correr en el teléfono. Se conecta en `src/especies/identificador.ts`; mientras valga `null`, la app avisa que todavía no está disponible.

## Huésped o visitante

Después del idioma, la app pregunta si la persona se hospeda o viene de visita. Se puede cambiar en La reserva, en **Mi visita**.

- **Huésped:** abre la cámara para leer el QR de su cabaña, y luego Inicio muestra la tarjeta de esa cabaña.
- **Visitante:** ve consejos de seguridad, y luego Inicio muestra accesos al mapa, los senderos y las aves.

Leer el QR de una cabaña convierte a cualquiera en huésped. Quien abre la app con ese QR no ve la pregunta.

## Idiomas

Español, inglés, francés, portugués, italiano, mandarín (chino simplificado) y cantonés (chino tradicional). La app pregunta la primera vez, con el idioma del teléfono ya marcado, y se puede cambiar en Inicio o en La reserva. El blog se muestra como se publica.

Para agregar otro, copia `src/idioma/en.ts`, tradúcelo y regístralo en `IdiomaContexto.tsx` y en `idiomas/`. Si falta un texto, `npm run tipos` lo señala.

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
| Textos, uno por idioma | `src/idioma/` |
| Orden e íconos de la información | `src/contenido/secciones.ts` |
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
