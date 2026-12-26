import { formatoPesos, formatoNumero } from '../../domain/utilidades';
import { BarraPago } from './BarraPago';
import { OrigenDato } from '../ui/OrigenDato';

export function DesgloseFactura({ factura, comparacion: c }) {
  const { resultado, faltan } = factura;

  return (
    <section className="panel desglose-bloques">
      <h2>Tu factura en tres partes</h2>
      <p className="ayuda">
        El total del recibo puede incluir aseo, alumbrado público, intereses, saldos o ajustes.
        Aquí se separan para no mezclarlos con el precio del kWh.
      </p>

      <BarraPago comparacion={c} />

      <div className="bloque">
        <h3>Energía estimada por la app <OrigenDato tipo="estimacion" /></h3>
        {resultado ? (
          <>
            <table className="desglose">
              <tbody>
                {resultado.filas.map((f) => (
                  <tr key={f.concepto}>
                    <td>{f.concepto}</td>
                    <td className="valor">{formatoPesos(f.valor)}</td>
                  </tr>
                ))}
                <tr className="total">
                  <td>Energía estimada</td>
                  <td className="valor">{formatoPesos(resultado.total)}</td>
                </tr>
              </tbody>
            </table>
            <p className="ayuda">
              Cada kWh adicional costaría {formatoPesos(resultado.costoMarginal)} según esta estimación.
              {resultado.subsidioPct !== null && ` El subsidio de tu recibo descuenta el ${formatoNumero(resultado.subsidioPct)} % del consumo de subsistencia.`}
              {(resultado.deRecibo.subsidio || resultado.deRecibo.contribucion) &&
                ' El subsidio o la contribución se tomaron de tu recibo, no del porcentaje de referencia.'}
            </p>
          </>
        ) : (
          <p className="ayuda">Para estimarla falta: {faltan.join(', ')}.</p>
        )}
      </div>

      <div className="bloque">
        <h3>Energía según tu recibo <OrigenDato tipo="recibo" /></h3>
        {c.energiaRecibo !== null ? (
          <table className="desglose">
            <tbody>
              <tr><td>Valor del servicio de energía</td><td className="valor">{formatoPesos(c.energiaRecibo)}</td></tr>
              {c.cargosEnergia !== 0 && (
                <>
                  <tr><td>Cuotas, mora y ajustes incluidos</td><td className="valor">{formatoPesos(c.cargosEnergia)}</td></tr>
                  <tr><td>Solo tu consumo <OrigenDato tipo="calculado" /></td><td className="valor">{formatoPesos(c.energiaConsumo)}</td></tr>
                </>
              )}
              {c.costoUnitarioAparente !== null && (
                <tr>
                  <td>Costo unitario aparente <OrigenDato tipo="calculado" /></td>
                  <td className="valor">{formatoPesos(c.costoUnitarioAparente)} por kWh</td>
                </tr>
              )}
              {c.diferenciaEstimacion !== null && (
                <tr>
                  <td>Diferencia con la estimación</td>
                  <td className="valor">
                    {Math.round(c.diferenciaEstimacion) > 0 ? '+' : ''}{formatoPesos(Math.round(c.diferenciaEstimacion) || 0)} ({formatoNumero(Math.round(c.diferenciaPct * 10) / 10 || 0)} %)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <p className="ayuda">Si tu recibo separa el valor del servicio de energía, escríbelo en el formulario para compararlo.</p>
        )}
        {c.aviso && <p className="nivel medio">{c.aviso}</p>}
      </div>

      <div className="bloque">
        <h3>Otros conceptos de la factura <OrigenDato tipo={c.otrosConceptos !== null ? 'calculado' : 'recibo'} /></h3>
        {c.totalPagar === null ? (
          <p className="ayuda">Escribe el total a pagar de tu recibo para separar los otros conceptos.</p>
        ) : (
          <table className="desglose">
            <tbody>
              <tr><td>Total a pagar del recibo</td><td className="valor">{formatoPesos(c.totalPagar)}</td></tr>
              {c.partesOtros.map((x) => (
                <tr key={x.concepto}><td>{x.concepto}</td><td className="valor">{formatoPesos(x.valor)}</td></tr>
              ))}
              {c.otrosConceptos !== null && (
                <tr className="total"><td>Otros conceptos de la factura</td><td className="valor">{formatoPesos(c.otrosConceptos)}</td></tr>
              )}
            </tbody>
          </table>
        )}
        <p className="ayuda">
          {c.totalPagar !== null && c.otrosConceptos === null
            ? 'Sin el valor del servicio de energía no se puede separar el total: se muestra como total facturado y no se usa como precio del kWh.'
            : 'Aseo, alumbrado público, intereses, saldos, ajustes y otros cobros que no son el precio de la energía.'}
        </p>
      </div>
    </section>
  );
}
