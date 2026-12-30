import type { IdEspecie } from '../especies/catalogo';

/** Textos en español. Es el idioma de referencia: los demás deben tener exactamente las mismas claves. */
type TextoSeccion = { titulo: string; parrafos?: string[]; puntos?: string[]; accion?: string; pendiente?: string };
type TextoApartado = { titulo: string; puntos: string[]; pendiente?: string };

export type TextoEspecie = { nombre: string; resumen: string; donde?: string; reconocer?: string; tamano?: string; comida?: string; pendiente?: string };

const secciones = {
  mision: { titulo: 'Misión', parrafos: ['Preservar la fauna y flora endémica reforestando, educando, buscando alternativas ecológicas y creando empleos para un estilo de vida más sustentable en las comunidades.'] },
  vision: { titulo: 'Visión', parrafos: ['Comunidades sostenibles que preservan los hábitats naturales y la vida silvestre.'] },
  programas: {
    titulo: 'Programas', parrafos: ['La reserva trabaja en cinco programas:'],
    puntos: ['Vivero comunitario', 'Campañas de esterilización de perros y gatos', 'Restauración de hábitats', 'Educación', 'Investigación'],
  },
  pueblo: { titulo: 'Pueblo Cerro Hermoso', pendiente: 'historia del pueblo, servicios y negocios que recomienda la comunidad.' },
  chacahua: {
    titulo: 'Lagunas de Chacahua',
    parrafos: [
      'El Parque Nacional Lagunas de Chacahua es área natural protegida desde 1937.',
      'Desde 2008 es también un humedal de importancia internacional, con 17,424 hectáreas inscritas en la Convención de Ramsar.',
      'La playa de la Bahía de Chacahua forma parte de un santuario para la protección de tortugas marinas desde 1986.',
    ],
  },
  'fauna-sensible': {
    titulo: 'Fauna sensible', parrafos: ['Los animales que verás son silvestres. En la zona hay cocodrilos: respeta los letreros y no te acerques a la orilla.'],
    puntos: ['Observa a distancia y en silencio.', 'No alimentes ni toques a ningún animal.', 'No uses flash, sobre todo de noche.', 'Si ves una tortuga o un nido en la playa, aléjate y no lo alumbres.'],
  },
  mar: {
    titulo: 'Mar y playa', parrafos: ['En mar abierto puede haber corrientes fuertes. Pregunta a la gente del lugar antes de meterte.'],
    puntos: ['No nades sin compañía ni de noche.', 'Lleva agua, sombrero y protección para el sol.', 'Llévate toda tu basura.'], pendiente: 'zonas seguras para nadar.',
  },
  senderos: {
    titulo: 'Senderos y caminatas', parrafos: ['Camina solo por los senderos marcados y avisa a alguien antes de salir.'],
    puntos: ['Usa calzado cerrado.', 'Lleva agua y repelente.', 'Guarda batería en el teléfono: la señal puede fallar.'],
  },
  aves: {
    titulo: 'Observación de aves', parrafos: ['El loro frente blanca (Amazona albifrons) es una de las aves nativas de la reserva. Come frutos y semillas, y al dispersarlas ayuda a regenerar el bosque.'],
    puntos: ['Sal temprano, cuando las aves están más activas.', 'Lleva binoculares y ropa de colores discretos.'],
  },
};

const apartados = {
  estancia: {
    titulo: 'Durante tu estancia',
    puntos: [
      'Cierra puertas y ventanas al salir para que no entren animales.',
      'Guarda la comida en recipientes cerrados. No la dejes afuera.',
      'Apaga luces y ventiladores cuando no los uses.',
      'Cuida el agua y llévate tu basura o sepárala.',
      'Por la noche, baja el volumen y usa poca luz.',
    ],
    pendiente: 'horarios de entrada y salida, agua potable, electricidad y dónde dejar la basura.',
  },
  seguridad: {
    titulo: 'Tu seguridad',
    puntos: [
      'Sacude zapatos, toallas y ropa de cama antes de usarlos: puede haber alacranes o arañas.',
      'De noche, camina con linterna y calzado cerrado.',
      'No te acerques a la orilla de la laguna: en la zona hay cocodrilos.',
      'Pregunta al personal antes de entrar al mar. Puede haber corrientes fuertes.',
      'No fumes ni enciendas fuego.',
    ],
    pendiente: 'salida de emergencia, punto de reunión, extintor y botiquín.',
  },
};

export type IdSeccion = keyof typeof secciones;
export type IdApartado = keyof typeof apartados;

export const es = {
  local: 'es-MX',
  pestanas: { inicio: 'Inicio', blog: 'Blog', camara: 'Cámara', mapa: 'Mapa', reserva: 'La reserva' },
  idioma: { titulo: 'Elige tu idioma', cambiar: 'Idioma', nota: 'Puedes cambiarlo después en La reserva.', continuar: 'Continuar' },
  porConfirmar: 'Por confirmar con la reserva:',
  volver: 'Volver',
  inicio: { sobre: 'BioReserva', noticias: 'Noticias', todo: 'Ver todo' },
  donar: {
    boton: 'Donar', titulo: 'Ayuda a cuidar la reserva', corto: 'Tu donativo apoya la restauración de hábitats, la educación y la investigación.',
    texto: 'El donativo llega a BioReserves Network, la organización sin fines de lucro de la BioReserva Cerro Hermoso. Apoya la restauración de hábitats, la educación, la investigación y las campañas de esterilización.',
    sinRed: 'Necesitas internet para donar. Vuelve aquí cuando tengas señal.', paypal: 'Donar con PayPal', nota: 'PayPal se abre en tu navegador. La app no ve ni guarda tus datos de pago.',
    apoyos: ['Hábitats', 'Educación', 'Investigación', 'Esterilización'],
  },
  blog: {
    traducido: 'Traducción automática', verOriginal: 'Ver original', verTraduccion: 'Ver traducción', traduciendo: 'Traduciendo…', fallaTraduccion: 'No se pudo traducir. Se muestra en español.',
    copia: (hace: string) => `Sin conexión. Lees la copia guardada ${hace}; se actualizará al volver la señal.`,
    vacio: 'Sin conexión. El blog se guardará aquí la primera vez que tengas internet.',
    fallaCopia: 'No se pudo actualizar el blog. Lees la copia guardada.', falla: 'No se pudo cargar el blog.', reintentar: 'Reintentar',
    actualizado: (hace: string) => `Actualizado ${hace}`, noExiste: 'Esta entrada ya no está en el blog.', pagina: 'Ver en la página',
    enlaces: 'Los videos y enlaces de la entrada necesitan conexión.',
  },
  hace: {
    momento: 'hace un momento', min: (n: number) => `hace ${n} min`, horas: (n: number) => `hace ${n} h`, dias: (n: number) => (n === 1 ? 'hace 1 día' : `hace ${n} días`),
  },
  mapa: {
    descripcion: 'Mapa de la reserva con caminos, vegetación, playa y mar', oceano: 'Océano Pacífico', carretera: 'Carretera',
    aqui: 'Estás aquí', ver: 'Ver dónde estoy', acercar: 'Acercar', alejar: 'Alejar',
    negado: 'Activa el permiso de ubicación en los ajustes del teléfono para ver dónde estás.', error: 'No hay señal GPS. Intenta en un lugar despejado.',
    buscando: 'Buscando tu ubicación…', cruce: 'Crucero El Zapotalito', sigue: (d: string) => `Estás a ${d} de la reserva. Sigue la línea amarilla.`, lejos: (d: string) => `Estás a ${d} de la reserva.`,
    sinLugares: 'Aquí aparecerán los puntos que marque la reserva.',
    toca: 'Toca un punto para saber más.',
    flora: 'Punto de interés de flora', interes: 'Punto de interés',
    acercate: (d: string) => `Acércate para conocer más. Está a ${d}.`,
    acercateSin: 'Acércate y activa tu ubicación para conocer más.',
    filtroFlora: 'Flora', filtroInteres: 'Interés', filtroZonas: 'Zonas',
    zonas: { entrada: 'Entrada', cabanas: 'Cabañas', banos: 'Baños y regaderas', estacionamiento: 'Estacionamiento', recepcion: 'Recepción', vivero: 'Vivero', agua: 'Agua potable', mirador: 'Mirador', otro: 'Zona de la reserva' },
  },
  camara: {
    titulo: 'Usa la cámara en la reserva', texto: 'Sirve para leer el código QR de tu cabaña y para fotografiar plantas y animales. Las fotos no salen de tu teléfono.',
    permitir: 'Permitir cámara', ajustes: 'Abrir ajustes', tomar: 'Tomar foto',
    otroQr: 'Este código QR no es de una cabaña de la reserva.', fallaFoto: 'No se pudo tomar la foto. Intenta de nuevo.', fallaCamara: 'No se pudo abrir la cámara.',
    foto: 'Foto tomada',
    cuidado: 'Observa a distancia. No toques ni comas nada que no conozcas.', otra: 'Tomar otra foto',
    ayudaEspecies: 'Acerca la cámara sin molestar al animal y toma la foto.',
    ayudaQr: 'Apunta al código QR de tu cabaña.',
    qr: 'QR de cabaña',
    queViste: '¿Qué viste?',
    noSe: 'No sé qué es',
    guardar: 'Guardar en mi cuaderno',
    verCuaderno: 'Ver mi cuaderno',
    pronto: 'Pronto la app te dirá qué especie es. Por ahora, elígela tú.',
  },
  cabana: {
    nombre: 'Cabaña', entendido: 'Entendido',
    noExiste: 'No encontramos esa cabaña', revisa: 'Revisa el código o pregunta al personal de la reserva.',
    vistazo: 'Lo que debes saber en un vistazo',
    reglas: ['Cierra puertas y ventanas', 'Guarda bien la comida', 'Apaga luces y ventiladores', 'Cuida el agua', 'Baja el volumen de noche', 'Llévate tu basura'],
  },
  emergencia: { titulo: 'En una emergencia', texto: 'Marca 911. Di que estás en la BioReserva Cerro Hermoso, Oaxaca, y describe dónde estás: qué ves cerca y por qué camino llegaste.', llamar: 'Llamar al 911', pendiente: 'teléfono del personal de guardia y clínica más cercana.' },
  visita: {
    pregunta: '¿Te hospedas en la reserva o vienes de visita?',
    cambiar: 'Mi visita',
    cambiarNota: 'Puedes cambiarlo después en La reserva.',
    hospedo: 'Me hospedo',
    hospedoNota: 'Lee el QR de tu cabaña y ve las instrucciones.',
    visito: 'Vengo de visita',
    visitoNota: 'Ve consejos de seguridad y recorre la reserva.',
    leerQr: 'Lee el QR de tu cabaña',
    consejos: [
      'No te acerques a la orilla de la laguna: en la zona hay cocodrilos.',
      'Pregunta al personal antes de entrar al mar. Puede haber corrientes fuertes.',
      'Camina solo por los senderos marcados y avisa a alguien antes de salir.',
      'No fumes ni enciendas fuego.',
    ],
  },
  fauna: {
    titulo: '¿Quién vive aquí?',
    corto: 'Fauna',
    especies: 'Especies',
    cuaderno: 'Mi cuaderno',
    marca: 'Marca lo que encuentres, con foto o sin ella.',
    todo: 'Todo',
    grupos: { aves: 'Aves', mamiferos: 'Mamíferos', plantas: 'Plantas' },
    uno: { aves: 'Ave', mamiferos: 'Mamífero', plantas: 'Planta' },
    vistas: (n: number, total: number) => `Has visto ${n} de ${total} especies`,
    veces: (n: number) => (n === 1 ? '1 avistamiento' : `${n} avistamientos`),
    fotos: (n: number) => (n === 1 ? '1 foto' : `${n} fotos`),
    nunca: 'Aún sin avistamientos',
    sinId: 'Sin identificar',
    sinFoto: 'Sin foto',
    loVi: 'Lo vi',
    tomarFoto: 'Tomar foto',
    guardado: 'Avistamiento guardado en tu cuaderno.',
    deshacer: 'Deshacer',
    historial: 'Tus avistamientos',
    borrar: 'Borrar',
    confirmar: 'Confirmar',
    privado: 'Tus avistamientos, fotos y lugares se quedan en este teléfono. Solo salen si tú los compartes.',
    enReserva: 'En la reserva',
    aDistancia: (d: string) => `A ${d} de la reserva`,
    sinLugar: 'Sin ubicación',
    compartir: 'Compartir mis avistamientos',
    compartirNota: 'Se comparte una tabla con especie, fecha y lugar, sin fotos ni datos tuyos. Con los de todos, la reserva sabe en qué épocas del año aparece cada especie.',
    falla: 'No se pudo guardar. Revisa el espacio del teléfono.',
  },
  ficha: {
    donde: 'Dónde buscar',
    reconocer: 'Cómo reconocer',
    cuidar: 'Cuida',
    cuidarTexto: 'Observa a distancia y en silencio.',
    cuidarPlanta: 'No cortes flores ni ramas.',
    ciencia: 'Datos científicos',
    cientifico: 'Nombre científico',
    familia: 'Familia',
    tamano: 'Tamaño',
    comida: 'Alimentación',
    estado: 'Conservación (UICN)',
    uicn: { LC: 'Preocupación menor' },
    noExiste: 'No encontramos esta especie.',
  },
  especies: {
    jacana: {
      nombre: 'Jacana norteña',
      resumen: 'Sus dedos muy largos reparten su peso y le permiten caminar sobre las plantas que flotan. El macho incuba los huevos.',
      donde: 'Lagunas y humedales con plantas flotantes.',
      reconocer: 'Pico y frente amarillos, cabeza oscura y cuerpo castaño.',
      tamano: '21 a 24 cm',
      comida: 'Insectos, caracoles, peces pequeños y semillas.',
    },
    aguila: {
      nombre: 'Águila pescadora',
      resumen: 'Se lanza al agua para atrapar peces. Sus patas tienen almohadillas ásperas que evitan que se le resbalen.',
      donde: 'Ramas y troncos altos cerca de la laguna y el mar.',
      reconocer: 'Cabeza blanca con una franja oscura en el ojo, dorso café y vientre blanco.',
      tamano: '55 a 58 cm; hasta 1.7 m con las alas abiertas',
      comida: 'Casi solo peces.',
    },
    loro: {
      nombre: 'Loro frente blanca',
      resumen: 'Es una de las aves nativas de la reserva. Al dispersar semillas ayuda a regenerar el bosque.',
      donde: 'Copas de los árboles, sobre todo temprano.',
      reconocer: 'Cuerpo verde, frente blanca y rojo alrededor de los ojos.',
      tamano: 'Unos 26 cm',
      comida: 'Frutos, semillas y nueces.',
    },
    coati: {
      nombre: 'Coatí',
      resumen: 'Es pariente del mapache y muy buen trepador. Las hembras andan en grupo con sus crías; los machos adultos suelen andar solos.',
      donde: 'Suelo del bosque y árboles, durante el día.',
      reconocer: 'Hocico largo y blanco en la punta, y cola larga que lleva levantada.',
      tamano: 'Alrededor de 1.1 m, con la cola',
      comida: 'Frutos, insectos y otros animales pequeños.',
    },
    flor: { nombre: 'Flor amarilla', resumen: 'Flor fotografiada en la reserva, con muchos estambres anaranjados.', pendiente: 'especie, familia y época de floración.' },
  } as Record<IdEspecie, TextoEspecie>,
  reservas: { titulo: '¿Qué reserva vas a visitar?', nota: 'Por ahora solo está disponible esta reserva.' },
  consejos: {
    titulo: 'Antes de tu visita',
    llevar: 'Qué llevar',
    cosas: ['Agua', 'Repelente', 'Calzado cerrado', 'Protección solar', 'Binoculares', 'Linterna'],
    aqui: 'Ya en la reserva',
    empezar: 'Empezar',
  },
  airbnb: { boton: 'Reservar una cabaña', titulo: 'Quédate en la reserva', texto: 'Las cabañas se reservan en Airbnb.', pronto: 'El enlace de Airbnb estará disponible pronto.' },
  consejosSeguridad: [{ titulo: 'Animales', nota: 'Mira a distancia. No los toques ni alimentes.' }, { titulo: 'Orillas', nota: 'Hay cocodrilos en la zona. No te acerques.' }, { titulo: 'Mar', nota: 'Puede haber corrientes fuertes. Pregunta antes de meterte.' }, { titulo: 'Fuego', nota: 'No fumes ni enciendas fuego.' }, { titulo: 'De noche', nota: 'Camina con linterna y calzado cerrado.' }],
  grupos: { quienes: 'Quiénes somos', comunidad: 'Comunidad', seguridad: 'Seguridad', visita: 'Tu visita' },
  seccionNoExiste: 'No encontramos esta sección.',
  secciones: secciones as Record<IdSeccion, TextoSeccion>,
  apartados: apartados as Record<IdApartado, TextoApartado>,
  fotos: { laguna: 'Aves posadas sobre un tronco en la laguna', flor: 'Flores amarillas en una mano', jacana: 'Jacana junto al agua', coaties: 'Dos coatíes al pie de un árbol', aguila: 'Águila pescadora sobre una rama' },
};

export type Textos = typeof es;
