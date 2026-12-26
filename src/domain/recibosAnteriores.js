import { aNumero } from './utilidades';
import { diasPeriodo, kwhDia, leerFecha } from './periodos';

// Datos del hogar que no cambian de un recibo a otro; el resto se vacía al empezar uno nuevo
export const CONSERVADOS = ['estrato', 'cs', 'tipoUsuario', 'personas', 'area', 'ingreso', 'comercializador'];

// Cuántas posiciones se corre el historial al pasar a un recibo que termina en fechaFin.
// null si falta una fecha o si la nueva no es posterior.
export function mesesHasta(recibo, fechaFin) {
  const actual = leerFecha(recibo.fechaFin);
  const nueva = leerFecha(fechaFin);
  if (!actual || !nueva || nueva <= actual) return null;
  // Si el usuario eligió otro mes para el recibo, el historial está rotulado con ese mes
  const corrido = recibo.mes === '' ? 0 : ((Number(recibo.mes) - actual.getMonth() + 18) % 12) - 6;
  const meses = (nueva.getFullYear() - actual.getFullYear()) * 12 + nueva.getMonth() - actual.getMonth() - corrido;
  return Math.max(1, meses);
}

const FILAS = [
  { id: 'kwh', titulo: 'Consumo', unidad: 'kWh', leer: (r) => aNumero(r.kwh) },
  { id: 'dia', titulo: 'Consumo por día', unidad: 'kWh/día', leer: (r) => kwhDia(r.kwh, diasPeriodo(r)) },
  { id: 'cu', titulo: 'Costo unitario', unidad: '$/kWh', leer: (r) => aNumero(r.cu) },
  { id: 'subsidio', titulo: 'Subsidio', unidad: '$', leer: (r) => aNumero(r.subsidioRecibo) },
  { id: 'energia', titulo: 'Energía', unidad: '$', leer: (r) => aNumero(r.valorEnergia) },
  { id: 'aseo', titulo: 'Aseo', unidad: '$', leer: (r) => aNumero(r.valorAseo) },
  { id: 'alumbrado', titulo: 'Alumbrado público', unidad: '$', leer: (r) => aNumero(r.valorAlumbrado) },
  { id: 'total', titulo: 'Total a pagar', unidad: '$', leer: (r) => aNumero(r.totalPagar) },
];

// Pone dos recibos lado a lado; solo las filas que están en los dos
export function compararRecibos(anterior, actual) {
  const filas = FILAS
    .map(({ leer, ...fila }) => ({ ...fila, antes: leer(anterior), ahora: leer(actual) }))
    .filter((x) => x.antes !== null && x.ahora !== null)
    .map((x) => ({
      ...x,
      diferencia: x.ahora - x.antes,
      pct: x.antes > 0 ? (x.ahora / x.antes - 1) * 100 : null,
    }));
  return filas.length === 0 ? null : filas;
}
