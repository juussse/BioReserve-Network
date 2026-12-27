/**
 * Información de la reserva. Está dentro de la app, así que se lee siempre sin conexión.
 * `pendiente` marca lo que la reserva debe confirmar; al completarlo, borra esa línea.
 */
export type Seccion = {
  id: string;
  titulo: string;
  icono: 'leaf' | 'eye' | 'hammer' | 'home' | 'water' | 'paw' | 'boat' | 'flame' | 'call' | 'man' | 'walk' | 'binoculars';
  foto?: 'laguna' | 'flor' | 'jacana' | 'coaties' | 'aguila';
  parrafos?: string[];
  puntos?: string[];
  pendiente?: string;
  accion?: { texto: string; url: string };
};

export type Grupo = { titulo: string; secciones: Seccion[] };

export const GRUPOS: Grupo[] = [
  {
    titulo: 'Quiénes somos',
    secciones: [
      {
        id: 'mision', titulo: 'Misión', icono: 'leaf', foto: 'flor',
        parrafos: ['Preservar la fauna y flora endémica reforestando, educando, buscando alternativas ecológicas y creando empleos para un estilo de vida más sustentable en las comunidades.'],
      },
      {
        id: 'vision', titulo: 'Visión', icono: 'eye', foto: 'aguila',
        parrafos: ['Comunidades sostenibles que preservan los hábitats naturales y la vida silvestre.'],
      },
      {
        id: 'programas', titulo: 'Programas', icono: 'hammer',
        parrafos: ['La reserva trabaja en cinco programas:'],
        puntos: ['Vivero comunitario', 'Campañas de esterilización de perros y gatos', 'Restauración de hábitats', 'Educación', 'Investigación'],
      },
    ],
  },
  {
    titulo: 'Comunidad',
    secciones: [
      {
        id: 'pueblo', titulo: 'Pueblo Cerro Hermoso', icono: 'home',
        pendiente: 'historia del pueblo, servicios y negocios que recomienda la comunidad.',
      },
      {
        id: 'chacahua', titulo: 'Lagunas de Chacahua', icono: 'water', foto: 'laguna',
        parrafos: [
          'El Parque Nacional Lagunas de Chacahua es área natural protegida desde 1937.',
          'Desde 2008 es también un humedal de importancia internacional, con 17,424 hectáreas inscritas en la Convención de Ramsar.',
          'La playa de la Bahía de Chacahua forma parte de un santuario para la protección de tortugas marinas desde 1986.',
        ],
      },
    ],
  },
  {
    titulo: 'Seguridad',
    secciones: [
      {
        id: 'emergencia', titulo: 'Contacto de emergencia', icono: 'call',
        parrafos: ['En una emergencia en México, marca 911. Di que estás en Cerro Hermoso, Oaxaca, y describe el lugar.'],
        pendiente: 'teléfono de la reserva y clínica más cercana.',
        accion: { texto: 'Llamar al 911', url: 'tel:911' },
      },
      {
        id: 'fauna-sensible', titulo: 'Fauna sensible', icono: 'paw', foto: 'coaties',
        parrafos: ['Los animales que verás son silvestres. En la zona hay cocodrilos: respeta los letreros y no te acerques a la orilla.'],
        puntos: ['Observa a distancia y en silencio.', 'No alimentes ni toques a ningún animal.', 'No uses flash, sobre todo de noche.', 'Si ves una tortuga o un nido en la playa, aléjate y no lo alumbres.'],
      },
      {
        id: 'mar', titulo: 'Mar y playa', icono: 'boat',
        parrafos: ['En mar abierto puede haber corrientes fuertes. Pregunta a la gente del lugar antes de meterte.'],
        puntos: ['No nades sin compañía ni de noche.', 'Lleva agua, sombrero y protección para el sol.', 'Llévate toda tu basura.'],
        pendiente: 'zonas seguras para nadar.',
      },
      {
        id: 'no-fumar', titulo: 'No fumar', icono: 'flame',
        parrafos: ['No fumes ni enciendas fuego dentro de la reserva. Una colilla puede causar un incendio y dañar a la fauna.'],
      },
    ],
  },
  {
    titulo: 'Tu visita',
    secciones: [
      {
        id: 'senderos', titulo: 'Senderos y caminatas', icono: 'walk',
        parrafos: ['Camina solo por los senderos marcados y avisa a alguien antes de salir.'],
        puntos: ['Usa calzado cerrado.', 'Lleva agua y repelente.', 'Guarda batería en el teléfono: la señal puede fallar.'],
        pendiente: 'nombres, distancia y dificultad de cada sendero.',
      },
      {
        id: 'aves', titulo: 'Observación de aves', icono: 'binoculars', foto: 'jacana',
        parrafos: ['El loro frente blanca (Amazona albifrons) es una de las aves nativas de la reserva. Come frutos y semillas, y al dispersarlas ayuda a regenerar el bosque.'],
        puntos: ['Sal temprano, cuando las aves están más activas.', 'Lleva binoculares y ropa de colores discretos.'],
      },
      {
        id: 'banos', titulo: 'Baños', icono: 'man',
        pendiente: 'ubicación y horario.',
      },
    ],
  },
];

export const buscarSeccion = (id: string) => GRUPOS.flatMap((g) => g.secciones).find((s) => s.id === id);
