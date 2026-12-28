import { Recomendaciones } from '../bienvenida/Recomendaciones';
import { BotonVolver, volver } from '../componentes/Portada';
import { useTextos } from '../idioma/IdiomaContexto';

export default function PantallaConsejos() {
  const t = useTextos();
  return <><Recomendaciones boton={t.cabana.entendido} onListo={volver} /><BotonVolver /></>;
}
