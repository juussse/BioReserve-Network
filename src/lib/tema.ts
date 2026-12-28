/**
 * Estilo Material 3 (Google) con los verdes de la reserva: superficies tonales en vez de sombras,
 * esquinas redondeadas y botones en forma de píldora. Títulos en Roboto.
 */
export const color = {
  /** Texto fuerte y títulos (onSurface). */
  bosque: '#191C1A',
  /** Verde principal (primary): botones llenos, íconos y enlaces. */
  hoja: '#1B6B4A',
  /** Contorno de campos y botones delineados (outline). */
  borde: '#707971',
  /** Relleno tonal de lo elegido (secondaryContainer); el texto encima va en `bosque`. */
  cielo: '#C4EBD3',
  /** Tarjetas y paneles (surfaceContainer). */
  hielo: '#EBF0EA',
  /** Lo presionado. */
  salvia: '#DCE8DF',
  /** Fondo de las pantallas (surface). */
  fondo: '#F6FAF5',
  papel: '#FFFFFF',
  tinta: '#191C1A',
  tenue: '#404943',
  /** Divisores (outlineVariant). */
  linea: '#D5DED6',
  aviso: '#D2E6F0',
  /** Texto sobre el verde principal. */
  enHoja: '#FFFFFF',
  /** Avisos de abajo (inverseSurface) y su acción (inversePrimary). */
  oscuro: '#2E312F',
  claro: '#8FD8AE',
};

/** Esquinas de tarjetas y paneles. Los botones son píldoras (mitad de su alto). */
export const radio = 16;

/** Elevación ligera, solo para lo que flota sobre el mapa o las fotos. */
export const sombra = { boxShadow: '0px 1px 3px rgba(0,0,0,0.18), 0px 2px 8px rgba(0,0,0,0.08)' } as const;

/** Roboto lleva el grosor en el nombre: no se combina con fontWeight. */
export const letra = { titulo: 'Roboto_600SemiBold', medio: 'Roboto_500Medium' };
