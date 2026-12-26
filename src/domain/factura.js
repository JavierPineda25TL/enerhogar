import { aNumero, aNumeroConSigno, formatoNumero as f } from './utilidades';
import { PARAMETROS_TARIFARIOS } from './constantes';
import { cargosEnergia, energiaDelConsumo } from './detalle';

// Subsidio (negativo) o contribución (positivo) del estrato, según los parámetros editables.
// undefined: estrato no elegido; null: el porcentaje del parámetro no es válido.
export function ajusteEstrato(estrato, parametros = PARAMETROS_TARIFARIOS) {
  const p = { ...PARAMETROS_TARIFARIOS, ...parametros };
  const pct = (campo, signo) => {
    const n = aNumero(p[campo]);
    return n === null ? null : (signo * n) / 100;
  };
  switch (String(estrato)) {
    case '1': return pct('subsidio1', -1);
    case '2': return pct('subsidio2', -1);
    case '3': return pct('subsidio3', -1);
    case '4': return 0;
    case '5': case '6': case 'comercial': return pct('contribucion', 1);
    default: return undefined;
  }
}

// 'baja' / 'alta' según los parámetros; un número escrito se respeta (versiones anteriores)
export function resolverSubsistencia(cs, parametros = PARAMETROS_TARIFARIOS) {
  const p = { ...PARAMETROS_TARIFARIOS, ...parametros };
  if (cs === 'baja') return aNumero(p.subsistenciaBaja);
  if (cs === 'alta') return aNumero(p.subsistenciaAlta);
  return aNumero(cs);
}

// Estima el valor de la energía del periodo con los datos del recibo.
// Devuelve null y la lista de datos que faltan si no se puede calcular.
export function calcularFactura(recibo, parametros = PARAMETROS_TARIFARIOS) {
  const { kwh, cu, estrato, cs, subsidioRecibo, contribucionRecibo } = recibo;
  const E = aNumero(kwh);
  const tarifa = aNumero(cu);
  const subsistencia = resolverSubsistencia(cs, parametros);
  const ajuste = ajusteEstrato(estrato, parametros);

  const faltan = [];
  if (E === null) faltan.push('consumo del mes (kWh)');
  if (tarifa === null || tarifa === 0) faltan.push('costo unitario CU');
  if (ajuste === undefined) faltan.push('estrato');
  if (ajuste === null) faltan.push('porcentaje de subsidio o contribución en los parámetros tarifarios');
  if (subsistencia === null) faltan.push('consumo de subsistencia');
  if (faltan.length > 0) return { resultado: null, faltan };

  const subsidioEscrito = aNumero(subsidioRecibo);
  const contribucionEscrita = aNumero(contribucionRecibo);
  const filas = [];
  let total;
  let costoMarginal; // lo que cuesta el siguiente kWh
  let subsidioPct = null; // % que descuenta de verdad el subsidio del recibo
  const deRecibo = { subsidio: false, contribucion: false };

  if (ajuste < 0) {
    // Estratos 1, 2 y 3: subsidio solo sobre el consumo de subsistencia
    const enSubsistencia = Math.min(E, subsistencia);
    const excedente = Math.max(0, E - subsistencia);
    deRecibo.subsidio = subsidioEscrito !== null;
    const subsidio = deRecibo.subsidio ? subsidioEscrito : enSubsistencia * tarifa * -ajuste;

    filas.push({ concepto: `Subsistencia ${f(enSubsistencia)} kWh × CU`, valor: enSubsistencia * tarifa });
    filas.push({
      concepto: deRecibo.subsidio ? 'Subsidio según tu recibo' : `Subsidio estimado ${f(-ajuste * 100)} % sobre subsistencia`,
      valor: -subsidio,
    });
    if (excedente > 0) filas.push({ concepto: `Excedente ${f(excedente)} kWh × CU`, valor: excedente * tarifa });

    total = enSubsistencia * tarifa - subsidio + excedente * tarifa;
    const base = enSubsistencia * tarifa;
    // El subsidio real puede ser menor que el tope del estrato: si está en el recibo, manda
    const descuento = deRecibo.subsidio && base > 0 ? subsidio / base : -ajuste;
    if (deRecibo.subsidio && base > 0) subsidioPct = descuento * 100;
    costoMarginal = E >= subsistencia ? tarifa : tarifa * (1 - descuento);
  } else {
    // Estrato 4 (sin ajuste) y estratos 5, 6 y comercial (contribución)
    const base = E * tarifa;
    filas.push({ concepto: `Consumo ${f(E)} kWh × CU`, valor: base });
    let contribucion = 0;
    if (ajuste > 0) {
      deRecibo.contribucion = contribucionEscrita !== null;
      contribucion = deRecibo.contribucion ? contribucionEscrita : base * ajuste;
      filas.push({
        concepto: deRecibo.contribucion ? 'Contribución según tu recibo' : `Contribución estimada ${f(ajuste * 100)} %`,
        valor: contribucion,
      });
    }
    total = base + contribucion;
    costoMarginal = tarifa * (1 + ajuste);
  }

  return { resultado: { filas, total, costoMarginal, deRecibo, subsidioPct }, faltan };
}

// Separa el total del recibo en energía y otros conceptos (aseo, alumbrado, intereses, saldos…)
export function compararConRecibo({ estimado = null, ...recibo }) {
  const { totalPagar, valorEnergia, kwh } = recibo;
  const total = aNumero(totalPagar);
  const energia = aNumero(valorEnergia);
  const E = aNumero(kwh);

  // Cuotas, mora y aproximaciones van dentro de «energía», pero no son consumo
  const consumo = energiaDelConsumo(recibo);
  const otros = total !== null && energia !== null ? total - energia : null;
  const partes = [
    { concepto: 'Aseo', valor: aNumero(recibo.valorAseo) },
    { concepto: 'Alumbrado público', valor: aNumero(recibo.valorAlumbrado) },
    { concepto: 'Seguridad y convivencia', valor: aNumero(recibo.valorSeguridad) },
    { concepto: 'Saldo anterior', valor: aNumeroConSigno(recibo.saldoAnterior) },
  ].filter((x) => x.valor !== null && x.valor !== 0);
  const resto = otros === null ? 0 : otros - partes.reduce((a, x) => a + x.valor, 0);
  if (partes.length > 0 && Math.abs(resto) >= 1) partes.push({ concepto: 'Sin identificar', valor: resto });

  const diferenciaEstimacion = consumo !== null && estimado !== null ? consumo - estimado : null;
  const diferenciaPct = diferenciaEstimacion !== null && estimado > 0 ? (diferenciaEstimacion / estimado) * 100 : null;

  return {
    totalPagar: total,
    energiaEstimada: estimado,
    energiaRecibo: energia,
    cargosEnergia: energia !== null ? cargosEnergia(recibo) : 0,
    energiaConsumo: consumo,
    otrosConceptos: otros,
    partesOtros: otros === null ? [] : partes,
    costoUnitarioAparente: consumo !== null && E > 0 ? consumo / E : null,
    diferenciaEstimacion,
    diferenciaPct,
    aviso: diferenciaPct !== null && Math.abs(diferenciaPct) > 5
      ? `La energía de tu recibo difiere ${f(Math.abs(diferenciaPct))} % de la estimación de la app. Revisa el costo unitario, el estrato y los subsidios o contribuciones: el comercializador puede incluir ajustes que la app no conoce.`
      : null,
  };
}
