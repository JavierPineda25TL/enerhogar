import { formatoNumero as f } from '../../domain/utilidades';

const MENSAJES = {
  cierra: 'El inventario explica tu factura con menos de 10 % de diferencia: el balance cierra.',
  faltante: 'Hay consumo sin explicar: revisa las horas reales de uso o equipos olvidados. Si el consumo sin explicar persiste, consulta a un electricista certificado.',
  sobrante: 'El inventario supera la factura: probablemente sobrestimaste horas o factores de uso.',
};

export function BalanceConsumo({ balance, total }) {
  if (!balance) {
    return (
      <div className="balance">
        <div><span className="ayuda">Estimado por equipos</span><b>{f(total)} kWh</b></div>
        <p className="ayuda">Ingresa el consumo del mes para compararlo con la factura.</p>
      </div>
    );
  }

  const signo = balance.diferencia > 0 ? '+' : '';
  return (
    <div className="balance">
      <div><span className="ayuda">Estimado por equipos</span><b>{f(balance.estimado)} kWh</b></div>
      <div><span className="ayuda">Factura</span><b>{f(balance.factura)} kWh</b></div>
      <div><span className="ayuda">No explicado</span><b>{signo}{f(balance.diferencia)} kWh</b></div>
      <p className={`nivel ${balance.tipo === 'cierra' ? 'bueno' : 'medio'}`}>{MENSAJES[balance.tipo]}</p>
    </div>
  );
}