# Reserva Cerro Hermoso

App de la Reserva Biológica Cerro Hermoso (Oaxaca, México) para iOS y Android. Hecha con Expo y React Native.

## Qué hace

- **Primera vez:** pregunta el idioma, la reserva y si la persona se hospeda o viene de visita, y muestra consejos para la visita.
- **Inicio:** accesos a fauna, blog, mapa y seguridad. También a la cabaña o a reservar en Airbnb.
- **Blog:** lee las entradas de [bioreservesnetwork.org](https://www.bioreservesnetwork.org/blog) y las guarda en el teléfono.
- **Fauna:** fichas de las especies, incluidas en la app, y un cuaderno con los avistamientos y fotos de cada persona.
- **Cámara:** toma fotos para el cuaderno y lee el QR de cada cabaña. El reconocimiento automático aún no está incluido.
- **Mapa:** muestra dónde está cada cosa y la posición con GPS. No da rutas. Funciona sin internet.
- **La reserva:** información y seguridad, incluidas en la app.
- **Donar:** abre PayPal en el navegador.
- **Marcar puntos del mapa:** herramienta interna. No aparece en la versión para las tiendas.

## Cómo funciona el blog sin conexión

1. Al abrir, muestra de inmediato la copia guardada.
2. Con internet, lee el canal RSS, y luego descarga fotos y textos completos.
3. Sin internet, avisa que lees la copia guardada.
4. Se actualiza sola al volver la señal, o al regresar a la app después de 30 minutos.

La copia conserva hasta 60 entradas. Necesita haberse abierto con internet al menos una vez.

## Puntos del mapa

1. En **La reserva**, abre **Marcar puntos del mapa** y toca **Marcar punto**.
2. Párate en el lugar, elige el tipo y ponle nombre. En los de fauna, elige la especie para enlazar su ficha.
3. Toca **Exportar** y guarda el archivo `.geojson`. También se abre en Google Earth.
4. Reemplaza `src/contenido/lugares.json` con ese archivo, ejecuta `npm test` y publica una versión.

Marca zonas de observación, no nidos ni madrigueras: el mapa es público.

El perfil `production` de `eas.json` apaga esta herramienta con `EXPO_PUBLIC_REGISTRO=no`. El perfil `prueba` la conserva. Quien compile de otra forma debe definir esa variable.

## Especies y avistamientos

`src/especies/catalogo.ts` tiene la lista y los datos que no se traducen. Los textos están en `especies`, dentro de cada archivo de `src/idioma/`, y las fotos en `src/contenido/fotos.ts`.

Un avistamiento se puede guardar con foto o sin ella. Todo queda en el teléfono: al desinstalar la app se pierde.

## Códigos QR de las cabañas

Cada código contiene `cerrohermoso://cabana/NÚMERO`. Al leerlo se abre la bienvenida, sin internet. También funciona desde la cámara normal del teléfono si la app está instalada. Los textos están en `src/idioma/` y el número máximo de cabañas en `src/contenido/bienvenida.ts`.

## Reconocimiento de especies

El modelo debe correr en el teléfono y se conectará en `src/especies/identificador.ts`. Mientras tanto, después de tomar una foto la persona elige qué especie vio.

## Huésped o visitante

- **Huésped:** después de los consejos se abre el lector de QR, y luego Inicio muestra el botón de su cabaña.
- **Visitante:** llega a Inicio, con el botón para reservar una cabaña.

Se puede cambiar en La reserva, en **Mi visita**. Leer el QR de una cabaña convierte a cualquiera en huésped, y quien abre la app con ese QR no ve las preguntas.

El enlace de Airbnb va en `AIRBNB`, en `src/lib/config.ts`. Mientras esté vacío, el botón avisa que estará disponible pronto. Para agregar otra reserva, edita `src/contenido/reservas.ts`; por ahora el contenido es solo de Cerro Hermoso.

## Idiomas

Español, inglés, francés, portugués, italiano, mandarín (chino simplificado), cantonés (chino tradicional) y japonés. La app pregunta la primera vez, con el idioma del teléfono ya marcado, y se puede cambiar en Inicio o en La reserva. El blog se muestra como se publica.

Para agregar otro, copia `src/idioma/en.ts`, tradúcelo y regístralo en `IdiomaContexto.tsx` y en `idiomas/`. Si falta un texto, `npm run tipos` lo señala.

## Mapa base

`src/contenido/mapaBase.json` tiene las líneas con latitud y longitud, y `docs/mapa-base.svg` es el mismo mapa como dibujo.

- Caminos: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL.
- Playa y vegetación: derivadas de [Sentinel-2 cloudless](https://s2maps.eu), de EOX IT Services GmbH (contiene datos Copernicus Sentinel modificados 2016 y 2017), licencia CC BY 4.0.

La playa y la vegetación son aproximadas y de 2016 y 2017. Conserva los créditos que aparecen bajo el mapa.

## Probarla

**Android:** en GitHub, abre **Actions**, **APK de prueba**, la ejecución más reciente, y descarga `cerro-hermoso-apk`. Descomprime e instala el `.apk`.

**Con una computadora:** requiere Node 22 y [Expo Go](https://expo.dev/go) para SDK 58, con el teléfono en la misma red. Escanea el código QR que aparece.

```bash
npm install
npx expo start
```

En la versión web, el blog no carga porque el sitio no permite lecturas desde otro dominio.

## Cambiar contenido

| Qué | Dónde |
| --- | --- |
| Textos, uno por idioma | `src/idioma/` |
| Orden e íconos de la información | `src/contenido/secciones.ts` |
| Dirección del blog, de PayPal y de Airbnb | `src/lib/config.ts` |
| Puntos del mapa | `src/contenido/lugares.json` |
| Especies | `src/especies/catalogo.ts` |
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
