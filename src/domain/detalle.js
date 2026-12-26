import { aNumero, aNumeroConSigno, formatoNumero as f, formatoPesos as p } from './utilidades';
import { diasEntre } from './periodos';

// ===== Detalle del recibo: los valores que trae la factura además de los básicos =====
// tipo: 'numero' (por defecto), 'fecha'
// signo: 'libre' si el recibo lo puede traer negativo; 'quitar' si el menos impreso sobra (subsidios)
export const GRUPOS_DETALLE = [
  {
    id: 'lectura', titulo: 'Lecturas del medidor',
    campos: [
      { campo: 'lecturaAnterior', etiqueta: 'Lectura anterior', unidad: 'kWh' },
      { campo: 'lecturaActual', etiqueta: 'Lectura actual', unidad: 'kWh' },
      { campo: 'factorMultiplo', etiqueta: 'Factor múltiplo', unidad: '', ayuda: 'En hogares casi siempre es 1' },
      { campo: 'promedioDiario', etiqueta: 'Promedio de consumo diario', unidad: 'kWh/día', ayuda: 'En algunos recibos es el de los 6 meses anteriores, no el de este periodo' },
    ],
  },
  {
    id: 'tarifa', titulo: 'Componentes del costo unitario',
    campos: [
      { campo: 'cuG', etiqueta: 'G: generación', unidad: '$/kWh', termino: 'componentes-cu' },
      { campo: 'cuT', etiqueta: 'T: transmisión', unidad: '$/kWh' },
      { campo: 'cuPR', etiqueta: 'PR: pérdidas', unidad: '$/kWh' },
      { campo: 'cuR', etiqueta: 'R: restricciones', unidad: '$/kWh' },
      { campo: 'cuD', etiqueta: 'D: distribución', unidad: '$/kWh' },
      { campo: 'cuC', etiqueta: 'C: comercialización', unidad: '$/kWh' },
    ],
  },
  {
    id: 'energia', titulo: 'Otros cobros dentro de la energía',
    campos: [
      { campo: 'cuotaAcuerdo', etiqueta: 'Cuota de acuerdo de pago', unidad: '$', termino: 'cuota-acuerdo' },
      { campo: 'moraEnergia', etiqueta: 'Interés por mora', unidad: '$' },
      { campo: 'ajusteEnergia', etiqueta: 'Aproximación a decenas del consumo', unidad: '$', signo: 'libre' },
      { campo: 'ajusteAcuerdo', etiqueta: 'Aproximación a decenas de la cuota', unidad: '$', signo: 'libre' },
    ],
  },
  {
    id: 'aseo', titulo: 'Conceptos del aseo',
    campos: [
      { campo: 'aseoFijo', etiqueta: 'Costo fijo', unidad: '$' },
      { campo: 'aseoVariable', etiqueta: 'Costo variable', unidad: '$' },
      { campo: 'aseoCredito', etiqueta: 'Nota crédito (N.C.)', unidad: '$', signo: 'libre' },
      { campo: 'aseoDebito', etiqueta: 'Nota débito (N.D.)', unidad: '$', signo: 'libre' },
      { campo: 'aseoMora', etiqueta: 'Interés por mora', unidad: '$' },
      { campo: 'aseoRedondeo', etiqueta: 'Redondeo de facturas anteriores', unidad: '$', signo: 'libre' },
      { campo: 'aseoAproximacion', etiqueta: 'Aproximación a decenas', unidad: '$', signo: 'libre' },
    ],
  },
  {
    id: 'tarifaAseo', titulo: 'Tarifa del servicio de aseo',
    campos: [
      { campo: 'aseoCRT', etiqueta: 'CRT: recolección y transporte', unidad: '$' },
      { campo: 'aseoTTE', etiqueta: 'TTE: tramo excedente', unidad: '$' },
      { campo: 'aseoCB', etiqueta: 'CB', unidad: '$' },
      { campo: 'aseoCDT', etiqueta: 'CDT: disposición final', unidad: '$' },
      { campo: 'aseoCCS', etiqueta: 'CCS: comercialización', unidad: '$' },
      { campo: 'aseoDCS', etiqueta: 'DCS', unidad: '$' },
      { campo: 'aseoOtros', etiqueta: 'Otros', unidad: '$' },
      { campo: 'aseoDesglose', etiqueta: 'Total del desglose', unidad: '$' },
      { campo: 'aseoTarifaMedia', etiqueta: 'Tarifa media', unidad: '$' },
      { campo: 'aseoSubsidio', etiqueta: 'Subsidio de aseo', unidad: '$', signo: 'quitar' },
      { campo: 'aseoVolumen', etiqueta: 'Volumen facturado', unidad: 'm³' },
      { campo: 'aseoBarridos', etiqueta: 'Barridos por semana', unidad: '' },
      { campo: 'aseoRecolecciones', etiqueta: 'Recolecciones por semana', unidad: '' },
      { campo: 'aseoTon1', etiqueta: 'Producción, mes 1', unidad: 't' },
      { campo: 'aseoTon2', etiqueta: 'Producción, mes 2', unidad: 't' },
      { campo: 'aseoTon3', etiqueta: 'Producción, mes 3', unidad: 't' },
      { campo: 'aseoMes1', etiqueta: 'Facturación, mes 1', unidad: '$' },
      { campo: 'aseoMes2', etiqueta: 'Facturación, mes 2', unidad: '$' },
      { campo: 'aseoMes3', etiqueta: 'Facturación, mes 3', unidad: '$' },
    ],
  },
  {
    id: 'alumbrado', titulo: 'Conceptos del alumbrado público',
    campos: [
      { campo: 'alumbradoImpuesto', etiqueta: 'Impuesto de alumbrado', unidad: '$' },
      { campo: 'alumbradoMora', etiqueta: 'Interés por mora', unidad: '$' },
      { campo: 'alumbradoRedondeo', etiqueta: 'Redondeo de facturas anteriores', unidad: '$', signo: 'libre' },
      { campo: 'alumbradoAproximacion', etiqueta: 'Aproximación a decenas', unidad: '$', signo: 'libre' },
    ],
  },
  {
    id: 'cuenta', titulo: 'Fechas y estado de cuenta',
    campos: [
      { campo: 'fechaEmision', etiqueta: 'Fecha de emisión', tipo: 'fecha' },
      { campo: 'fechaPago', etiqueta: 'Fecha de pago oportuno', tipo: 'fecha' },
      { campo: 'fechaSuspension', etiqueta: 'Suspensión a partir de', tipo: 'fecha' },
      { campo: 'fechaUltimoPago', etiqueta: 'Fecha del último pago', tipo: 'fecha' },
      { campo: 'ultimoPago', etiqueta: 'Valor del último pago', unidad: '$' },
      { campo: 'saldoAnterior', etiqueta: 'Saldo anterior', unidad: '$', signo: 'libre' },
      { campo: 'facturasVencidas', etiqueta: 'Facturas vencidas', unidad: '' },
      { campo: 'montoVencido', etiqueta: 'Valor de las facturas vencidas', unidad: '$' },
      { campo: 'financiaciones', etiqueta: 'Financiaciones pendientes', unidad: '' },
      { campo: 'saldoFinanciado', etiqueta: 'Saldo de la financiación', unidad: '$', termino: 'cuota-acuerdo' },
      { campo: 'tasaMora', etiqueta: 'Tasa por mora', unidad: '%' },
      { campo: 'montoReclamo', etiqueta: 'Valor en reclamo', unidad: '$' },
    ],
  },
  {
    id: 'calidad', titulo: 'Calidad del servicio',
    campos: [
      { campo: 'diu', etiqueta: 'DIU: horas sin servicio', unidad: 'h', termino: 'calidad' },
      { campo: 'diug', etiqueta: 'DIUG: máximo de horas', unidad: 'h' },
      { campo: 'fiu', etiqueta: 'FIU: interrupciones', unidad: '' },
      { campo: 'fiug', etiqueta: 'FIUG: máximo de interrupciones', unidad: '' },
      { campo: 'grupoCalidad', etiqueta: 'Grupo de calidad', unidad: '' },
    ],
  },
];

export const CAMPOS_DETALLE = GRUPOS_DETALLE.flatMap((g) => g.campos.map((c) => c.campo));

const leer = (recibo, campo) => aNumeroConSigno(recibo[campo]);
// Suma lo que esté escrito; null si no hay nada
function sumar(recibo, campos) {
  const valores = campos.map((c) => leer(recibo, c)).filter((n) => n !== null);
  return valores.length === 0 ? null : valores.reduce((a, b) => a + b, 0);
}

// Cobros que el recibo suma en «energía» pero no son consumo de este periodo
export const cargosEnergia = (recibo) =>
  sumar(recibo, ['cuotaAcuerdo', 'moraEnergia', 'ajusteEnergia', 'ajusteAcuerdo']) ?? 0;

// Valor de la energía sin esos cobros. Es lo que se compara con la estimación y con los kWh.
export function energiaDelConsumo(recibo) {
  const energia = aNumero(recibo.valorEnergia);
  return energia === null ? null : energia - cargosEnergia(recibo);
}

const CU = ['cuG', 'cuT', 'cuPR', 'cuR', 'cuD', 'cuC'];
const ASEO = ['aseoFijo', 'aseoVariable', 'aseoCredito', 'aseoDebito', 'aseoMora', 'aseoRedondeo', 'aseoAproximacion'];
const TARIFA_ASEO = ['aseoCRT', 'aseoTTE', 'aseoCB', 'aseoCDT', 'aseoCCS', 'aseoDCS', 'aseoOtros'];
const ALUMBRADO = ['alumbradoImpuesto', 'alumbradoMora', 'alumbradoRedondeo', 'alumbradoAproximacion'];
const completos = (recibo, campos) => campos.every((c) => leer(recibo, c) !== null);

// Comprueba que las cuentas del recibo cuadren. Solo incluye las que se pueden hacer
// con lo que hay escrito. La tolerancia cubre los redondeos que hace el comercializador.
export function comprobarRecibo(recibo) {
  const lista = [];
  const comprobar = (id, titulo, calculado, impreso, tolerancia, unidad) => {
    if (calculado === null || impreso === null) return;
    const diferencia = impreso - calculado;
    lista.push({ id, titulo, calculado, impreso, diferencia, cuadra: Math.abs(diferencia) <= tolerancia + 1e-6, unidad });
  };

  const kwh = aNumero(recibo.kwh);
  const cu = aNumero(recibo.cu);
  if (completos(recibo, ['lecturaAnterior', 'lecturaActual'])) {
    const factor = aNumero(recibo.factorMultiplo) ?? 1;
    comprobar('lecturas', 'Lectura actual menos la anterior', (leer(recibo, 'lecturaActual') - leer(recibo, 'lecturaAnterior')) * factor, kwh, 1, 'kWh');
  }
  comprobar('dias', 'Días entre las dos fechas', diasEntre(recibo.fechaInicio, recibo.fechaFin), aNumero(recibo.dias), 1, 'días');
  if (completos(recibo, CU)) comprobar('cu', 'Suma de los componentes del CU', sumar(recibo, CU), cu, 0.05, '$/kWh');
  const subsidio = aNumero(recibo.subsidioRecibo);
  const contribucion = aNumero(recibo.contribucionRecibo);
  if (kwh !== null && cu !== null && (subsidio !== null || contribucion !== null || String(recibo.estrato) === '4')) {
    comprobar('energia', 'Consumo, subsidio y cobros de la energía',
      kwh * cu - (subsidio ?? 0) + (contribucion ?? 0) + cargosEnergia(recibo), aNumero(recibo.valorEnergia), 10, '$');
  }
  if (completos(recibo, ['aseoFijo', 'aseoVariable'])) comprobar('aseo', 'Conceptos del aseo', sumar(recibo, ASEO), aNumero(recibo.valorAseo), 10, '$');
  if (completos(recibo, ['aseoCRT', 'aseoCB', 'aseoCDT', 'aseoCCS'])) comprobar('tarifaAseo', 'Desglose de la tarifa de aseo', sumar(recibo, TARIFA_ASEO), aNumero(recibo.aseoDesglose), 1, '$');
  if (completos(recibo, ['alumbradoImpuesto'])) comprobar('alumbrado', 'Conceptos del alumbrado', sumar(recibo, ALUMBRADO), aNumero(recibo.valorAlumbrado), 10, '$');
  if (completos(recibo, ['valorEnergia', 'valorAseo', 'valorAlumbrado'])) {
    comprobar('total', 'Energía más los otros cobros', sumar(recibo, ['valorEnergia', 'valorAseo', 'valorAlumbrado', 'valorSeguridad', 'saldoAnterior']), aNumero(recibo.totalPagar), 10, '$');
  }
  return lista;
}

// Lo que el recibo dice y conviene saber. Informa y sugiere preguntar; no afirma causas ni derechos.
export function hallazgosRecibo(recibo, dias = null) {
  const lista = [];
  const superados = [];
  const [diu, diug, fiu, fiug] = ['diu', 'diug', 'fiu', 'fiug'].map((c) => aNumero(recibo[c]));
  if (diu !== null && diug !== null && diu > diug) superados.push(`${f(diu)} horas sin servicio, con un máximo de ${f(diug)}`);
  if (fiu !== null && fiug !== null && fiu > fiug) superados.push(`${f(fiu)} interrupciones, con un máximo de ${f(fiug)}`);
  if (superados.length > 0) {
    lista.push({ id: 'calidad', tono: 'medio', texto: `Tu servicio superó el máximo de interrupciones garantizado en 12 meses: ${superados.join(' y ')}. Pregunta a tu comercializador si te corresponde una compensación.` });
  } else if (diu !== null && diug !== null && fiu !== null && fiug !== null) {
    lista.push({ id: 'calidad', tono: 'bueno', texto: `Las interrupciones del servicio están dentro del máximo garantizado: ${f(diu)} de ${f(diug)} horas y ${f(fiu)} de ${f(fiug)} veces en 12 meses.` });
  }

  const cuota = aNumero(recibo.cuotaAcuerdo);
  const saldo = aNumero(recibo.saldoFinanciado);
  if (cuota > 0 && saldo > 0) {
    const cuotas = Math.ceil(Math.round((saldo / cuota) * 100) / 100);
    lista.push({ id: 'financiacion', tono: 'neutro', texto: `Pagas ${p(cuota)} de un acuerdo del que debes ${p(saldo)}: a ese ritmo faltan cerca de ${cuotas} ${cuotas === 1 ? 'cuota' : 'cuotas'}, sin contar intereses.` });
  }

  const mora = sumar(recibo, ['moraEnergia', 'aseoMora', 'alumbradoMora']);
  if (mora > 0) lista.push({ id: 'mora', tono: 'medio', texto: `Este recibo cobra ${p(mora)} de intereses por mora. Revisa si el pago anterior se hizo después de la fecha límite.` });

  const kwh = aNumero(recibo.kwh);
  const promedio = aNumero(recibo.promedioDiario);
  if (kwh !== null && dias > 0 && promedio !== null && Math.abs(kwh / dias - promedio) >= 0.1) {
    lista.push({ id: 'promedio', tono: 'neutro', texto: `El recibo imprime un promedio de ${f(promedio)} kWh al día y este periodo da ${f(kwh / dias)}. No es un error: algunos comercializadores imprimen el promedio de los 6 meses anteriores.` });
  }
  return lista;
}
