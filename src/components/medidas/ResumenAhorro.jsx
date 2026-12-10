import { formatoNumero as f, formatoPesos, formatoRetorno } from '../../domain/utilidades';

export function ResumenAhorro({ resumen: r }) {
  if (r.cantidad === 0) {
    return <p className="ayuda">Marca una o más medidas para ver el ahorro combinado.</p>;
  }

  return (
    <div>
      <div className="resumen">
        <div>
          <span className="ayuda">Ahorro</span>
          <b>{f(r.ahorro)} kWh</b>
          <span className="ayuda">{f(r.ahorroPct)} % del mes</span>
        </div>
        <div>
          <span className="ayuda">Dinero al mes</span>
          <b>{r.ahorroPesos === null ? '—' : formatoPesos(r.ahorroPesos)}</b>
          <span className="ayuda">{r.ahorroPesos === null ? 'Calcula la factura' : `${formatoPesos(r.ahorroPesos * 12)} al año`}</span>
        </div>
        <div>
          <span className="ayuda">Inversión</span>
          <b>{formatoPesos(r.costo)}</b>
          <span className="ayuda">{r.costoCompleto ? `Retorno: ${formatoRetorno(r.retorno)}` : 'Falta el costo de alguna medida'}</span>
        </div>
        <div>
          <span className="ayuda">CO₂ evitado</span>
          <b>{r.co2Anual === null ? '—' : `${f(r.co2Anual)} kg`}</b>
          <span className="ayuda">al año</span>
        </div>
      </div>
      {r.rango && (
        <p>
          Tu paquete de {r.cantidad} {r.cantidad === 1 ? 'medida' : 'medidas'} ahorra {f(r.ahorroPct)} %:{' '}
          <strong>{r.rango.nombre}</strong>{r.rango.tiempo && ` (típico en ${r.rango.tiempo})`}.
        </p>
      )}
      <p className="ayuda">
        Las medidas se combinan en cadena: cada una actúa sobre el consumo que dejó la anterior.
        El ahorro parte del inventario, así que es tan preciso como las horas y potencias que ingresaste.
      </p>
    </div>
  );
}