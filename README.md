# BioReserve Network

App de la BioReserva Cerro Hermoso (Oaxaca, México) para iOS y Android. Hecha con Expo y React Native, con el estilo Material 3 de Google (Roboto, superficies tonales y botones en píldora).

## Qué hace

- **Primera vez:** pregunta el idioma, la reserva y si la persona se hospeda o viene de visita, y muestra consejos para la visita.
- **Al abrir:** el logo de la reserva al centro, que se desvanece cuando la app está lista.
- **Pestañas:** Inicio, Fauna, Cámara, Mapa y La reserva, con transición suave al cambiar.
- **Inicio:** la cabaña o el enlace a Airbnb, las últimas noticias del blog y donar.
- **Traducción del blog:** las noticias vienen en español de la página y se traducen en el propio teléfono con Google ML Kit (módulo local `modules/traductor`). La primera vez para cada idioma se descarga su modelo (unos 30 MB) y después funciona sin internet; cada traducción se guarda. La entrada dice *Traducción automática* y permite ver el original. El cantonés usa el modelo de chino simplificado. En la web y en Expo Go se muestra en español.
- **Blog:** lee las entradas de [bioreservesnetwork.org](https://www.bioreservesnetwork.org/blog) y las guarda en el teléfono.
- **Fauna:** fichas de las especies, incluidas en la app, y un cuaderno con los avistamientos y fotos de cada persona.
- **Cámara:** toma fotos para el cuaderno y lee el QR de cada cabaña. El reconocimiento automático aún no está incluido.
- **Mapa:** muestra dónde está cada cosa y se centra en ti al entrar. Al abrirlo pide permiso de ubicación y muestra el punto azul con un haz hacia donde mira el teléfono (brújula). No da rutas. Funciona sin internet.
- **La reserva:** una sola lista con la cabaña, antes de tu visita, seguridad, quiénes somos, comunidad, donar, reservar, mi visita e idioma.
- **Avisos:** los mensajes breves aparecen abajo en un recuadro oscuro y se van solos.
- **Donar:** abre PayPal en el navegador.
- **Marcar puntos del mapa:** herramienta interna. No aparece en la versión para las tiendas.

## Cómo funciona el blog sin conexión

1. Al abrir, muestra de inmediato la copia guardada.
2. Con internet, lee el canal RSS, y luego descarga fotos y textos completos.
3. Sin internet, avisa que lees la copia guardada.
4. Se actualiza sola al volver la señal, o al regresar a la app después de 30 minutos.

La copia conserva hasta 60 entradas. Necesita haberse abierto con internet al menos una vez.

## Puntos del mapa

Hay cuatro tipos:

- **Planta:** punto verde chico. De lejos solo dice que es un punto de interés de flora e invita a acercarse; a menos de 40 m muestra el nombre y la información.
- **Punto de interés:** punto ámbar chico, con un dato curioso o relevante. Funciona igual que las plantas.
- **Zona de la reserva:** cuadro más grande con símbolo (entrada, cabañas, baños, estacionamiento, recepción, vivero, agua, mirador u otra). La entrada lleva el logo. Al tocarlo dice qué es.
- **Zona de riesgo:** no se dibuja como punto sino como una mancha roja difuminada. Los puntos a menos de 30 m se unen en una franja continua, para marcar una orilla o un borde. Se ve con cualquier filtro.

Para marcarlos:

1. En **La reserva**, abre **Marcar puntos del mapa** y toca **Marcar punto**.
2. Párate en el lugar y espera a que la precisión baje a unos ±5 m. Elige el tipo y escribe el nombre y la información.
3. En las zonas de riesgo, el formulario se queda abierto: camina 5 a 15 m y guarda el siguiente punto. Toca **Terminar** al acabar.
4. Toca **Exportar** y guarda el archivo `.geojson`. También se abre en Google Earth.
5. Reemplaza `src/contenido/lugares.json` con ese archivo, ejecuta `npm test` y publica una versión.

### Modo prueba

En **Puntos y senderos**, el interruptor **Modo prueba** traslada tu posición real a la reserva: la primera lectura del GPS cae frente a las cabañas y después te mueves igual que caminas. Sirve para probar el registro de puntos y senderos desde cualquier lugar. Lo que marques en este modo se guarda aparte, se exporta con `prueba-` en el nombre y se borra con **Borrar todo lo de prueba**. **Volver a las cabañas** te recoloca. Los mapas muestran la etiqueta *Modo prueba* mientras está activo.

### Fotos de los puntos

Cada planta y punto de interés tiene un ID corto (`FL-…` o `PI-…`) que aparece en el registro, al guardar y en el archivo exportado (`codigo`). Para ponerle foto, guárdala en `assets/puntos/` con el nombre del ID y agrégala en `src/contenido/fotosPuntos.ts`. La foto aparece abajo de la tarjeta, fundida con un degradado, cuando la persona está cerca. En la versión de prueba, los puntos sin foto muestran el espacio con su ID.

### Acomodar puntos

Los puntos marcados en este teléfono se pueden arrastrar: mantenlo presionado hasta que el teléfono vibre, muévelo y suéltalo. Se guarda la nueva posición y el punto queda marcado como `ajustado`. En el registro también se pueden mover los puntos de las zonas de riesgo, que ahí se ven como puntitos rojos.

### Senderos

1. En **Marcar puntos del mapa**, toca **Grabar sendero**, ponle nombre y toca **Empezar a grabar**. La pantalla se queda encendida.
2. Camina el sendero. Cada lectura del GPS se guarda en bruto y se dibuja en el mapa como un punto, con el último en rojo. No se guardan las lecturas con más de ±25 m ni las que caen a menos de 2 m de la anterior.
3. Si un punto cae mal, toca **Pausar** y **Borrar último punto** las veces necesarias, y luego **Seguir grabando**.
4. Para agregar puntos sin dejar de grabar, toca **Agregar punto** en el mapa: el formulario se abre encima y el GPS sigue grabando.
5. Toca **Terminar**. Si la app se cierra a medio camino, al volver a entrar se recupera lo grabado.
6. **Exportar** lleva los senderos en el mismo `.geojson`, como líneas (`tipo: sendero`) con la precisión de cada punto. El suavizado se hace al publicarlos.
7. Graba cada sendero **varias veces**, de ser posible con distintos teléfonos: en la lista, **Grabar otra vez** suma una grabación al mismo sendero (se agrupan por nombre, también entre teléfonos).

Para publicar, junta los `.geojson` exportados de todos los teléfonos y ejecuta:

```
python3 scripts/fusionar-senderos.py lugares-*.geojson
```

El script combina las grabaciones de cada sendero ponderando cada punto por la precisión que reportó el GPS (las lecturas buenas pesan más, de cualquier teléfono), ignora los tramos donde una grabación se desvió, suaviza y simplifica, y escribe `src/contenido/senderos.json`. En una prueba con 5 grabaciones simuladas (error de 4 a 10 m cada una), el resultado quedó a 3.3 m del trazo real. Los senderos publicados se dibujan punteados en el mapa.

### Punto azul

El punto azul se desliza suave entre una lectura del GPS y la siguiente. Si la persona va por un sendero publicado o un camino, el punto se dibuja ligeramente inclinado hacia la línea (hasta un 60 % de la distancia cuando está muy cerca, nada a más de 12 a 30 m según la precisión), sin pegarse a ella. Las distancias a los puntos usan la posición real.

Una zona marcada reemplaza la aproximada que trae la app (por ejemplo, las cabañas). Los puntos de versiones anteriores (fauna, baños, peligro…) se convierten solos a los tipos nuevos.

No marques nidos, madrigueras ni plantas que puedan saquear: el mapa es público.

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

### Imagen del mapa

`scripts/mapa-realista.py` genera las teselas de `assets/mapa/` y `src/mapa/teselas.ts`: toma los colores reales de Sentinel-2 (10 m por píxel) y les agrega textura de árboles, arena y oleaje. **La textura es generada, no es foto**: los árboles no están donde están los reales. Para una vista fiel se puede reemplazar por una foto aérea de dron o por ortofotos de INEGI, cortadas en las mismas teselas.

```
python3 scripts/mapa-realista.py sat.png <origen x> <origen y>
```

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

## Cómo llegar sin internet

El mapa incluye los alrededores, desde el crucero de El Zapotalito en la carretera federal 200 hasta la costa (`src/mapa/entorno.ts`, imagen `assets/mapa/entorno.jpg`: Sentinel-2 cloudless 2020 de EOX con los caminos de OpenStreetMap). La ruta de llegada está marcada en amarillo dentro de la imagen. Alrededor hay un margen que se difumina, y las orillas de la imagen de la reserva se funden con la satelital. Todo eso lo genera `python3 scripts/mapa-entorno.py` (después de `mapa-realista.py`), que imprime los valores para `geo.ts` y `entorno.ts`. Si la persona está dentro de esa zona, ve su punto azul y el aviso "Sigue la línea amarilla". Nada del mapa, las fotos de fauna ni la cámara necesita internet; solo el blog (y, una sola vez, el modelo de traducción).

## Red de senderos desde una grabación con idas y vueltas

`python3 scripts/red-senderos.py export.geojson src/contenido/senderos.json`

Quita los saltos imposibles del GPS (más de 30 m entre dos lecturas seguidas), junta las pasadas que quedan a menos de 3 m (`UMBRAL`, se puede cambiar con un tercer argumento) en un solo camino y deja separadas las que están más lejos. El resultado son tramos entre cruces, que la app dibuja punteados.

## Zona de las cabañas a partir de la foto del dron

`python3 scripts/reserva-dron.py` y luego `python3 scripts/mapa-entorno.py`

La foto (`scripts/datos/dron/foto.jpg`) no se pega: se alinea con los senderos y puntos grabados con GPS (pares de puntos en `PARES`, error de 1 a 3 m) y de ella se sacan vegetación, caminos, techos y patios, que se dibujan con el estilo del mapa. Las teselas originales de `mapa-realista.py` quedan en `scripts/datos/entorno/reserva-original/`.

## Ajustar el dibujo del mapa en la reserva

En Registro → "Ajustar el dibujo del mapa" se mueve la imagen del mapa (no los puntos ni los senderos) con flechas de 25 cm o 1 m, hasta que los caminos dibujados coincidan con los grabados. Se guarda en el teléfono y sale en el archivo exportado como `ajusteMapa: { este_m, norte_m }`, para fijarlo en el mapa de todos.
