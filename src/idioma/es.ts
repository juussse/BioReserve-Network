/** Textos en español. Es el idioma de referencia: los demás deben tener exactamente las mismas claves. */
type TextoSeccion = { titulo: string; parrafos?: string[]; puntos?: string[]; accion?: string; pendiente?: string };
type TextoApartado = { titulo: string; puntos: string[]; pendiente?: string };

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
  emergencia: {
    titulo: 'Contacto de emergencia', parrafos: ['En una emergencia en México, marca 911. Di que estás en Cerro Hermoso, Oaxaca, y describe el lugar.'],
    accion: 'Llamar al 911', pendiente: 'teléfono de la reserva y clínica más cercana.',
  },
  'fauna-sensible': {
    titulo: 'Fauna sensible', parrafos: ['Los animales que verás son silvestres. En la zona hay cocodrilos: respeta los letreros y no te acerques a la orilla.'],
    puntos: ['Observa a distancia y en silencio.', 'No alimentes ni toques a ningún animal.', 'No uses flash, sobre todo de noche.', 'Si ves una tortuga o un nido en la playa, aléjate y no lo alumbres.'],
  },
  mar: {
    titulo: 'Mar y playa', parrafos: ['En mar abierto puede haber corrientes fuertes. Pregunta a la gente del lugar antes de meterte.'],
    puntos: ['No nades sin compañía ni de noche.', 'Lleva agua, sombrero y protección para el sol.', 'Llévate toda tu basura.'], pendiente: 'zonas seguras para nadar.',
  },
  'no-fumar': { titulo: 'No fumar', parrafos: ['No fumes ni enciendas fuego dentro de la reserva. Una colilla puede causar un incendio y dañar a la fauna.'] },
  senderos: {
    titulo: 'Senderos y caminatas', parrafos: ['Camina solo por los senderos marcados y avisa a alguien antes de salir.'],
    puntos: ['Usa calzado cerrado.', 'Lleva agua y repelente.', 'Guarda batería en el teléfono: la señal puede fallar.'], pendiente: 'nombres, distancia y dificultad de cada sendero.',
  },
  aves: {
    titulo: 'Observación de aves', parrafos: ['El loro frente blanca (Amazona albifrons) es una de las aves nativas de la reserva. Come frutos y semillas, y al dispersarlas ayuda a regenerar el bosque.'],
    puntos: ['Sal temprano, cuando las aves están más activas.', 'Lleva binoculares y ropa de colores discretos.'],
  },
  banos: { titulo: 'Baños', pendiente: 'ubicación y horario.' },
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
  inicio: { sobre: 'Reserva Biológica', lugar: 'Costa de Oaxaca, México', reciente: 'Lo más reciente', todo: 'Ver todo' },
  donar: {
    boton: 'Donar', titulo: 'Ayuda a cuidar la reserva', corto: 'Tu donativo apoya la restauración de hábitats, la educación y la investigación.',
    texto: 'El donativo llega a BioReserves Network, la organización sin fines de lucro de la Reserva Biológica Cerro Hermoso. Apoya la restauración de hábitats, la educación, la investigación y las campañas de esterilización.',
    sinRed: 'Necesitas internet para donar. Vuelve aquí cuando tengas señal.', paypal: 'Donar con PayPal', nota: 'PayPal se abre en tu navegador. La app no ve ni guarda tus datos de pago.',
  },
  blog: {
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
    buscando: 'Buscando tu ubicación…', lejos: (d: string) => `Estás a ${d} de la reserva.`, sinRutas: 'Los senderos aparecerán aquí cuando la reserva los registre.',
    dificultad: { facil: 'fácil', media: 'media', dificil: 'difícil' },
  },
  camara: {
    titulo: 'Usa la cámara en la reserva', texto: 'Sirve para leer el código QR de tu cabaña y para fotografiar plantas y animales. Las fotos no salen de tu teléfono.',
    permitir: 'Permitir cámara', ajustes: 'Abrir ajustes', ayuda: 'Apunta al QR de tu cabaña, o toma una foto de una planta o animal', tomar: 'Tomar foto',
    otroQr: 'Este código QR no es de una cabaña de la reserva.', fallaFoto: 'No se pudo tomar la foto. Intenta de nuevo.', fallaCamara: 'No se pudo abrir la cámara.',
    foto: 'Foto tomada', sinModelo: 'Aún no podemos reconocer especies',
    sinModeloTexto: 'Estamos preparando un modelo con especies de la zona. Cuando esté listo, aquí verás el nombre y la información de lo que fotografíes, incluso sin internet.',
    cuidado: 'Observa a distancia. No toques ni comas nada que no conozcas.', otra: 'Tomar otra foto',
  },
  cabana: {
    pantalla: 'Tu cabaña', nombre: 'Cabaña', bienvenido: 'Te damos la bienvenida a la reserva', lee: 'Lee esto antes de instalarte.', entendido: 'Entendido',
    noExiste: 'No encontramos esa cabaña', revisa: 'Revisa el código o pregunta al personal de la reserva.',
  },
  emergencia: { titulo: 'En una emergencia', texto: 'Marca 911. Di que estás en la Reserva Biológica Cerro Hermoso, Oaxaca, y describe dónde estás: qué ves cerca y por qué camino llegaste.', llamar: 'Llamar al 911', pendiente: 'teléfono del personal de guardia y clínica más cercana.' },
  visita: {
    pregunta: '¿Te hospedas en la reserva o vienes de visita?',
    cambiar: 'Mi visita',
    cambiarNota: 'Puedes cambiarlo después en La reserva.',
    hospedo: 'Me hospedo',
    hospedoNota: 'Lee el QR de tu cabaña y ve las instrucciones.',
    visito: 'Vengo de visita',
    visitoNota: 'Ve consejos de seguridad y recorre la reserva.',
    despues: 'Lo hago después',
    verInstrucciones: 'Ver instrucciones y seguridad',
    leerQr: 'Lee el QR de tu cabaña',
    leerQrNota: 'Verás las instrucciones de tu estancia.',
    antes: 'Antes de recorrerla, ten en cuenta:',
    consejos: [
      'No te acerques a la orilla de la laguna: en la zona hay cocodrilos.',
      'Pregunta al personal antes de entrar al mar. Puede haber corrientes fuertes.',
      'Camina solo por los senderos marcados y avisa a alguien antes de salir.',
      'No fumes ni enciendas fuego.',
    ],
  },
  grupos: { quienes: 'Quiénes somos', comunidad: 'Comunidad', seguridad: 'Seguridad', visita: 'Tu visita' },
  seccionNoExiste: 'No encontramos esta sección.',
  secciones: secciones as Record<IdSeccion, TextoSeccion>,
  apartados: apartados as Record<IdApartado, TextoApartado>,
  fotos: { laguna: 'Aves posadas sobre un tronco en la laguna', flor: 'Flores amarillas en una mano', jacana: 'Jacana junto al agua', coaties: 'Dos coatíes al pie de un árbol', aguila: 'Águila pescadora sobre una rama' },
};

export type Textos = typeof es;
