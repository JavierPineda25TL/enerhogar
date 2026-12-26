import { formatoNumero, formatoPesos } from '../../domain/utilidades';

// Qué parte del total a pagar es energía y qué parte son otros cobros.
// Solo se dibuja cuando el recibo trae los dos valores y son coherentes.
export function BarraPago({ comparacion: c }) {
  if (!(c.totalPagar > 0) || c.energiaRecibo === null || c.otrosConceptos < 0) return null;
  const energia = (c.energiaRecibo / c.totalPagar) * 100;

  return (
    <div className="barra-pago" style={{ '--energia': `${energia}%` }}>
      <div className="barra-pago-tramos" aria-hidden="true">
        {energia > 0 && <span className="tramo-energia" />}
        {energia < 100 && <span className="tramo-otros" />}
      </div>
      <dl>
        <div>
          <dt><i className="muestra-energia" />Energía</dt>
          <dd>{formatoPesos(c.energiaRecibo)} <small>{formatoNumero(energia)} %</small></dd>
        </div>
        <div>
          <dt><i className="muestra-otros" />Otros cobros</dt>
          <dd>{formatoPesos(c.otrosConceptos)} <small>{formatoNumero(100 - energia)} %</small></dd>
        </div>
      </dl>
    </div>
  );
}
