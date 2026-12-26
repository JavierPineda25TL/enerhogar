import { leerFecha } from './periodos';

// ===== Recibo de ejemplo de la guía =====
// Mismos conceptos que una factura real de energía de Valledupar. El consumo, las lecturas, las fechas,
// los pagos y las deudas son inventados. No lleva nombre, dirección, cuenta, medidor ni número de factura.
// Los valores se escriben como los imprime el recibo: punto para los miles y coma para los decimales.
export const EJEMPLO = {
  fechaInicio: '2026-03-15', fechaFin: '2026-04-14', dias: '30', tipoLectura: 'real',
  estrato: '2', tipoUsuario: 'hogar', cs: 'baja',
  kwh: '198', cu: '1.012,72',
  totalPagar: '190.820', valorEnergia: '119.610', valorAseo: '53.990,00', valorAlumbrado: '17.220,00', valorSeguridad: '0,00',
  subsidioRecibo: '-85.731,88',

  lecturaAnterior: '4310', lecturaActual: '4508', factorMultiplo: '1', promedioDiario: '6,11',
  cuG: '408,34', cuT: '49,64', cuPR: '144,09', cuR: '84,44', cuD: '130,73', cuC: '195,47',
  ajusteEnergia: '0,20', moraEnergia: '3,12', cuotaAcuerdo: '4.821,00', ajusteAcuerdo: '-1,00',

  aseoFijo: '40.543,83', aseoVariable: '13.190,59', aseoCredito: '-30,01', aseoDebito: '162,83',
  aseoMora: '118,40', aseoRedondeo: '-,83', aseoAproximacion: '5,19',
  aseoCRT: '10.652,54', aseoTTE: '0,00', aseoCB: '37.369,27', aseoCDT: '4.223,02', aseoCCS: '4.409,05',
  aseoDCS: '0,00', aseoOtros: '0,00', aseoDesglose: '56.653,88', aseoTarifaMedia: '68.485,07', aseoSubsidio: '-12.604,37',
  aseoVolumen: '0,00', aseoBarridos: '3', aseoRecolecciones: '3',
  aseoTon1: '0,07', aseoTon2: '0,08', aseoTon3: '0,08',
  aseoMes1: '52.910,20', aseoMes2: '53.104,66', aseoMes3: '53.480,90',
  alumbradoImpuesto: '17.175,73', alumbradoMora: '41,20', alumbradoRedondeo: '-1,97', alumbradoAproximacion: '5,04',

  fechaEmision: '2026-04-17', fechaPago: '2026-04-27', fechaSuspension: '2026-04-28',
  fechaUltimoPago: '2026-03-30', ultimoPago: '187.340', saldoAnterior: '0', facturasVencidas: '0', montoVencido: '0',
  financiaciones: '1', saldoFinanciado: '57.852', tasaMora: '0,50',
  diu: '48,20', diug: '64,73', fiu: '37', fiug: '61', grupoCalidad: '12',
};

// Las seis barras anteriores al periodo actual, de la más antigua a la más reciente
export const HISTORIAL_EJEMPLO = ['164', '171', '183', '190', '205', '193'];

// Cómo se ve un valor del ejemplo en el papel
export function impreso(campo) {
  const valor = EJEMPLO[campo] ?? '';
  return leerFecha(valor) ? valor.split('-').reverse().join('/') : valor;
}
