import { formatoNumero, formatoPesos } from '../../domain/utilidades';
import { OrigenDato } from '../ui/OrigenDato';

export function TarjetaIndicador({ indicador: ind }) {
  if (!ind.disponible) {
    return (
      <div className="tarjeta vacia">
        <span className="tarjeta-titulo">{ind.titulo}</span>
        <p className="ayuda">Falta: {ind.falta.join(', ')}.</p>
      </div>
    );
  }

  const signo = ind.conSigno && ind.valor > 0 ? '+' : '';
  const texto = ind.moneda ? formatoPesos(ind.valor) : signo + formatoNumero(ind.valor);

  return (
    <div className="tarjeta">
      <span className="tarjeta-titulo">{ind.titulo} <OrigenDato tipo={ind.origen} /></span>
      <b className="tarjeta-valor">
        {texto} <small>{ind.unidad}</small>
      </b>
      {ind.nivel && <span className={`nivel ${ind.nivel.tono}`}>{ind.nivel.etiqueta}</span>}
      <p className="ayuda">{ind.detalle}</p>
    </div>
  );
}
