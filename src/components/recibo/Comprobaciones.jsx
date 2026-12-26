import { formatoNumero, formatoPesos } from '../../domain/utilidades';

const DOS_DECIMALES = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function mostrar(valor, unidad) {
  if (unidad === '$') return formatoPesos(valor);
  if (unidad === '$/kWh') return `$ ${DOS_DECIMALES.format(valor)}`;
  return `${formatoNumero(valor)} ${unidad}`;
}

// Si las cuentas del recibo cuadran, y lo que conviene mirar en él
export function Comprobaciones({ comprobaciones, hallazgos }) {
  if (comprobaciones.length === 0 && hallazgos.length === 0) return null;
  const fallan = comprobaciones.filter((c) => !c.cuadra).length;

  return (
    <section className="panel comprobaciones">
      <h2>Revisión de tu recibo</h2>
      {comprobaciones.length > 0 && (
        <>
          <p>
            {fallan === 0
              ? 'Las cuentas que se pueden revisar cuadran.'
              : `${fallan} ${fallan === 1 ? 'cuenta no cuadra' : 'cuentas no cuadran'} con lo que escribiste. Revisa primero si falta un valor o hay un error al copiarlo.`}
          </p>
          <table className="desglose">
            <tbody>
              {comprobaciones.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.titulo}
                    {!c.cuadra && <small className="ayuda">Da {mostrar(c.calculado, c.unidad)} y escribiste {mostrar(c.impreso, c.unidad)}</small>}
                  </td>
                  <td className="valor">
                    <span className={`nivel ${c.cuadra ? 'bueno' : 'medio'}`}>{c.cuadra ? 'Cuadra' : 'Revisar'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {hallazgos.map((h) => <p key={h.id} className={`nivel ${h.tono}`}>{h.texto}</p>)}
    </section>
  );
}
