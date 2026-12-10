import { useHogar } from '../../hooks/useHogar';
import { CampoSelect } from '../ui/Campos';
import { MATRIZ } from '../../domain/constantes';

export function MatrizGestion() {
  const { estado, dispatch } = useHogar();

  return (
    <div className="matriz">
      {MATRIZ.map((dim, i) => (
        <CampoSelect key={dim.dimension} id={`madurez-${i}`} etiqueta={dim.dimension}
          vacio="Sin responder"
          valor={estado.madurez[i] === null ? '' : String(estado.madurez[i])}
          opciones={dim.niveles.map((texto, nivel) => ({ valor: String(nivel), etiqueta: `${nivel} · ${texto}` }))}
          onCambio={(v) => dispatch({ tipo: 'ACTUALIZAR_MADUREZ', indice: i, valor: v === '' ? null : Number(v) })} />
      ))}
    </div>
  );
}