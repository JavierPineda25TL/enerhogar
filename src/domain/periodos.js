import { aNumero } from './utilidades';

// ===== Periodos de facturación: días, kWh por día y comparación =====

export const LECTURAS = [
  { valor: 'real', etiqueta: 'Real' },
  { valor: 'estimada', etiqueta: 'Estimada' },
  { valor: 'promedio', etiqueta: 'Promedio' },
  { valor: 'ajuste', etiqueta: 'Ajuste o refacturación' },
];

const NO_REALES = ['estimada', 'promedio', 'ajuste'];

// Una lectura sin indicar se trata como real; las estimadas, promedio o
// ajustes se muestran pero no entran en la referencia.
export const esLecturaReal = (tipo) => !NO_REALES.includes(tipo);

export const periodoVacio = () => ({ kwh: '', dias: '', tipoLectura: '', nota: '', motivos: [] });

// Lee 'AAAA-MM-DD' en hora local (nunca UTC). Devuelve null si no es una fecha válida.
export function leerFecha(texto) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(texto ?? '').trim());
  if (!m) return null;
  const anio = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  const fecha = new Date(anio, mes - 1, dia);
  if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) return null;
  return fecha;
}

// Días entre dos fechas; null si falta alguna o si el fin es anterior al inicio
export function diasEntre(fechaInicio, fechaFin) {
  const inicio = leerFecha(fechaInicio);
  const fin = leerFecha(fechaFin);
  if (!inicio || !fin || fin < inicio) return null;
  return Math.round((fin - inicio) / 86400000);
}

// Días del periodo: lo que el usuario escribió a mano tiene prioridad sobre las fechas
export function diasPeriodo({ dias, fechaInicio, fechaFin }) {
  const manual = aNumero(dias);
  return manual !== null ? manual : diasEntre(fechaInicio, fechaFin);
}

export function kwhDia(kwh, dias) {
  const E = aNumero(kwh);
  const d = aNumero(dias);
  if (E === null || d === null || d === 0) return null;
  return E / d;
}

const variacion = (actual, anterior) =>
  actual === null || anterior === null || anterior === 0 ? null : (actual / anterior - 1) * 100;

// Variación del consumo facturado entre dos periodos ({ kwh, dias }).
// Avisa cuando la duración difiere en más de 3 días o en más del 10 %.
export function compararPeriodos(actual, anterior) {
  const kA = aNumero(actual?.kwh);
  const kB = aNumero(anterior?.kwh);
  const dA = aNumero(actual?.dias);
  const dB = aNumero(anterior?.dias);

  const faltan = [];
  if (kA === null) faltan.push('consumo del periodo actual');
  if (kB === null) faltan.push('consumo del periodo anterior');
  if (faltan.length > 0) return { resultado: null, faltan };

  const diaA = kwhDia(kA, dA);
  const diaB = kwhDia(kB, dB);
  const diferenciaDias = dA !== null && dB !== null ? dA - dB : null;
  const duracionDistinta = diferenciaDias !== null && dB > 0
    && (Math.abs(diferenciaDias) > 3 || Math.abs(diferenciaDias) / dB > 0.1);

  let aviso = null;
  if (duracionDistinta) {
    aviso = `Los periodos tienen distinta duración (${dA} y ${dB} días): compara el consumo por día, no el total.`;
  } else if (diaA === null || diaB === null) {
    aviso = 'Faltan los días facturados de algún periodo: parte de la variación en kWh puede deberse solo a la duración del periodo.';
  }

  return {
    resultado: {
      nombre: 'Variación del consumo facturado',
      variacionKwh: variacion(kA, kB),
      variacionKwhDia: variacion(diaA, diaB),
      kwhDiaActual: diaA,
      kwhDiaAnterior: diaB,
      diferenciaDias,
      duracionDistinta,
      aviso,
    },
    faltan,
  };
}
