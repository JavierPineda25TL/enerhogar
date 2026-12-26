import { GLOSARIO } from '../../domain/glosario';
import { LimitesRecibo } from '../ui/Limites';
import { OrigenDato } from '../ui/OrigenDato';

export function VistaGlosario() {
  return (
    <section className="seccion">
      <h1>Cómo leer tu recibo</h1>
      <p className="entradilla">Las palabras que aparecen en la factura de energía, explicadas de forma sencilla.</p>

      <div className="dos-columnas">
        <div className="panel destacado">
          <h3>kW no es lo mismo que kWh</h3>
          <p>
            <b>kW</b> es potencia: qué tanto pide un equipo en cada momento. <b>kWh</b> es energía: potencia por tiempo.
            Un bombillo de 10 W encendido 100 horas consume lo mismo que una plancha de 1.000 W durante 1 hora: 1 kWh.
          </p>
          <p>
            <b>El valor en pesos no mide eficiencia.</b> Dos hogares con el mismo consumo pueden pagar distinto por el
            estrato, los subsidios, la contribución o los otros conceptos de la factura.
          </p>
        </div>
        <div className="panel">
          <h3>De dónde sale cada cifra en la app</h3>
          <ul className="lista-origen">
            <li><OrigenDato tipo="recibo" /> kWh, días, fechas, total, valor de la energía y tipo de lectura.</li>
            <li><OrigenDato tipo="calculado" /> kWh por día, variaciones, indicadores, inventario y Pareto.</li>
            <li><OrigenDato tipo="estimacion" /> Factura estimada, ahorros, retorno, sistema solar y CO₂ evitado.</li>
          </ul>
        </div>
      </div>

      <dl className="glosario">
        {GLOSARIO.map((t) => (
          <div key={t.id} className="termino" id={`termino-${t.id}`}>
            <dt>{t.termino}</dt>
            <dd>{t.definicion}</dd>
          </div>
        ))}
      </dl>

      <LimitesRecibo />
    </section>
  );
}
