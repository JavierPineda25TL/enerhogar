import { aNumero } from './utilidades';

const DIAS_MES = 30;

// kWh al mes de un equipo; null si falta un dato o no tiene sentido
export function kwhEquipo(e) {
  const potencia = aNumero(e.potencia);
  const cantidad = aNumero(e.cantidad);
  const horas = aNumero(e.horas);
  const uso = aNumero(e.uso);
  if ([potencia, cantidad, horas, uso].some((v) => v === null)) return null;
  if (horas > 24 || uso > 100) return null;
  return (potencia * cantidad * horas * (uso / 100) * DIAS_MES) / 1000;
}

export function analizarInventario(inventario, kwhRecibo) {
  const equipos = inventario.map((e) => ({ ...e, kwh: kwhEquipo(e) }));
  const validos = equipos.filter((e) => e.kwh !== null && e.kwh > 0);
  const total = validos.reduce((a, e) => a + e.kwh, 0);

  // Pareto: de mayor a menor, con porcentaje acumulado.
  // Es USE si antes de él no se había llegado al 80 %.
  let acumulado = 0;
  const pareto = [...validos]
    .sort((a, b) => b.kwh - a.kwh)
    .map((e) => {
      const previo = acumulado;
      acumulado += e.kwh;
      return {
        id: e.id,
        nombre: e.nombre,
        kwh: e.kwh,
        porcentaje: (e.kwh / total) * 100,
        acumulado: (acumulado / total) * 100,
        esUSE: previo / total < 0.8,
      };
    });

  // Balance: ¿los equipos explican la factura?
  const E = aNumero(kwhRecibo);
  let balance = null;
  if (E > 0 && total > 0) {
    const diferencia = E - total;
    const pct = (diferencia / E) * 100;
    balance = {
      estimado: total,
      factura: E,
      diferencia,
      pct,
      tipo: Math.abs(pct) < 10 ? 'cierra' : diferencia > 0 ? 'faltante' : 'sobrante',
    };
  }

  return { equipos, total, pareto, usos: pareto.filter((p) => p.esUSE), balance };
}