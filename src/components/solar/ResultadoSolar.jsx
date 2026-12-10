import { formatoNumero as f, formatoPesos, formatoRetorno } from '../../domain/utilidades';
import { OrigenDato } from '../ui/OrigenDato';

export function ResultadoSolar({ solar }) {
  const { resultado: r, faltan } = solar;

  if (!r) {
    return (
      <div className="panel vacio">
        <h3>Sistema propuesto</h3>
        <p>Para dimensionarlo falta: {faltan.join(', ')}.</p>
      </div>
    );
  }

  const ahorroKwp = r.kwpSinMedidas - r.kwpNecesario;

  return (
    <div className="panel">
      <h3>Sistema propuesto <OrigenDato tipo="estimacion" /></h3>
      <div className="paneles" aria-hidden="true">
        {Array.from({ length: Math.min(r.paneles, 40) }, (_, i) => <i key={i} />)}
      </div>
      <div className="resumen">
        <div><span className="ayuda">Potencia</span><b>{f(r.kwpInstalado)} kWp</b></div>
        <div><span className="ayuda">Paneles</span><b>{r.paneles}</b></div>
        <div><span className="ayuda">Área aproximada</span><b>{f(r.area)} m²</b></div>
        <div><span className="ayuda">Generación</span><b>{f(r.generacion)} kWh/mes</b></div>
        <div><span className="ayuda">Inversión</span><b>{r.inversion === null ? '—' : formatoPesos(r.inversion)}</b></div>
        <div><span className="ayuda">Ahorro mensual</span><b>{r.ahorroPesos === null ? '—' : formatoPesos(r.ahorroPesos)}</b></div>
        <div><span className="ayuda">Retorno</span><b>{formatoRetorno(r.retorno)}</b></div>
        <div><span className="ayuda">CO₂ evitado</span><b>{r.co2Anual === null ? '—' : `${f(r.co2Anual)} kg/año`}</b></div>
      </div>
      <p>
        Cubre {f(r.aCubrir)} kWh de los {f(r.restante)} kWh que consumes después de las medidas de ahorro.
      </p>
      {ahorroKwp > 0.005 && (
        <p className="nivel bueno">
          Sin las medidas de eficiencia necesitarías {f(r.kwpSinMedidas)} kWp: {f(ahorroKwp)} kWp más.
        </p>
      )}
      <p className="ayuda">
        Cálculo de prediseño. Un instalador debe verificar sombras, orientación, estructura y la conexión con el operador de red.
      </p>
    </div>
  );
}