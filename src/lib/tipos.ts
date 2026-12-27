export type Bloque = { tipo: 'texto' | 'titulo' | 'lista'; texto: string };

export type Entrada = {
  id: string;
  titulo: string;
  resumen: string;
  enlace: string;
  /** Fecha en formato ISO. */
  fecha: string;
  imagen?: string;
  /** Texto completo; falta hasta que se descarga la página de la entrada. */
  cuerpo?: Bloque[];
};

export type BlogGuardado = { entradas: Entrada[]; actualizado: string | null };
