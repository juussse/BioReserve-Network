import type { FOTOS } from '../contenido/fotos';

export type Grupo = 'aves' | 'mamiferos' | 'plantas';
export type IdEspecie = 'jacana' | 'aguila' | 'loro' | 'coati' | 'flor';
export type Especie = {
  id: IdEspecie; grupo: Grupo;
  /** Faltan mientras la reserva no confirme de qué especie se trata. */
  cientifico?: string; familia?: string;
  /** Lista Roja de la UICN. LC: preocupación menor. */
  uicn?: 'LC';
  foto?: keyof typeof FOTOS; encuadre?: { left: `${number}%`; top: `${number}%` };
};

/**
 * Especies de la reserva. Para agregar una: ponla aquí, su foto en fotos.ts y sus textos en cada archivo de src/idioma.
 * Fuentes: Animal Diversity Web, All About Birds, World Parrot Trust, Mammals of Texas y Lista Roja de la UICN.
 */
export const ESPECIES: Especie[] = [
  { id: 'jacana', grupo: 'aves', cientifico: 'Jacana spinosa', familia: 'Jacanidae', uicn: 'LC', foto: 'jacana', encuadre: { left: '31%', top: '20%' } },
  { id: 'aguila', grupo: 'aves', cientifico: 'Pandion haliaetus', familia: 'Pandionidae', uicn: 'LC', foto: 'aguila', encuadre: { left: '80%', top: '20%' } },
  { id: 'loro', grupo: 'aves', cientifico: 'Amazona albifrons', familia: 'Psittacidae', uicn: 'LC' },
  { id: 'coati', grupo: 'mamiferos', cientifico: 'Nasua narica', familia: 'Procyonidae', uicn: 'LC', foto: 'coaties', encuadre: { left: '50%', top: '80%' } },
  { id: 'flor', grupo: 'plantas', foto: 'flor', encuadre: { left: '45%', top: '50%' } },
];

export const buscarEspecie = (id: unknown) => ESPECIES.find((e) => e.id === id);
