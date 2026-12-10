import { formatoNumero as f } from './utilidades';
import { MESES_LARGOS } from './constantes';
import { esLecturaReal, kwhDia, leerFecha } from './periodos';

// ===== Seguimiento: hacer y verificar (PHVA) =====

export const AVISO_COINCIDENCIA =
  'La coincidencia en el tiempo no prueba que el cambio se deba a esta acción. Otros factores (clima, personas, horarios) también influyen.';

export const MOTIVOS = [
  { id: 'personas', etiqueta: 'Cambió el número de personas' },
  { id: 'horarios', etiqueta: 'Cambiaron los horarios en casa' },
  { id: 'aire', etiqueta: 'Se usó más o menos el aire acondicionado' },
  { id: 'equipos', etiqueta: 'Hay equipos nuevos' },
  { id: 'otro', etiqueta: 'Otro motivo' },
];

export const UMBRAL_VARIACION = 10; // % frente al periodo anterior

const normalizar = (p) => (p !== null && typeof p === 'object' ? p : { kwh: p });
const media = (lista) => lista.reduce((a, b) => a + b, 0) / lista.length;

// Mes del calendario de cada posición del historial (la 11 es el periodo del recibo)
export const mesDelPeriodo = (indice, mesFinal) => (mesFinal - 11 + indice + 24) % 12;

// Compara el kWh/día promedio de los periodos reales antes y después de la fecha de una acción.
// El periodo del mismo mes de la acción no se usa: no se sabe qué parte fue antes y qué parte después.
export function evaluarAccion(historial, fecha, { mesFinal, anioFinal }) {
  const f0 = leerFecha(fecha);
  if (!f0) return { resultado: null, faltan: ['fecha de la acción'] };

  const claveAccion = f0.getFullYear() * 12 + f0.getMonth();
  const claveFinal = anioFinal * 12 + mesFinal;
  const antes = [];
  const despues = [];

  historial.map(normalizar).forEach((p, i) => {
    if (!esLecturaReal(p.tipoLectura)) return;
    const valor = kwhDia(p.kwh, p.dias);
    if (valor === null) return;
    const clave = claveFinal - (11 - i);
    if (clave < claveAccion) antes.push(valor);
    else if (clave > claveAccion) despues.push(valor);
  });

  const faltan = [];
  if (antes.length === 0) faltan.push('al menos un periodo con lectura real y días facturados antes de la acción');
  if (despues.length === 0) faltan.push('al menos un periodo con lectura real y días facturados después de la acción');
  if (faltan.length > 0) return { resultado: null, faltan };

  const a = media(antes);
  const d = media(despues);
  return {
    resultado: {
      antes: a,
      despues: d,
      diferencia: d - a,
      variacionPct: a > 0 ? (d / a - 1) * 100 : null,
      periodosAntes: antes.length,
      periodosDespues: despues.length,
      aviso: AVISO_COINCIDENCIA,
    },
    faltan,
  };
}

// Mensajes para los periodos que cambian ±10 % o más frente al anterior.
// Preguntan, no afirman causas.
export function describirVariaciones(analisis, mesFinal) {
  const { puntos = [], porDia } = analisis;
  const unidad = porDia ? 'kWh por día' : 'kWh';
  const nombre = (p) => MESES_LARGOS[mesDelPeriodo(p.indice, mesFinal)];

  return puntos
    .map((p, i) => ({ p, previo: puntos[i - 1], siguiente: puntos[i + 1] }))
    .filter(({ p }) => p.variacion !== null && Math.abs(p.variacion) >= UMBRAL_VARIACION)
    .map(({ p, previo, siguiente }) => {
      let frente = `${f(previo.valor)} ${unidad} en ${nombre(previo)}`;
      if (siguiente) {
        frente = f(siguiente.valor) === f(previo.valor)
          ? `${f(previo.valor)} ${unidad} en ${nombre(previo)} y ${nombre(siguiente)}`
          : `${frente} y ${f(siguiente.valor)} ${unidad} en ${nombre(siguiente)}`;
      }
      const sube = p.variacion > 0;
      return {
        indice: p.indice,
        variacion: p.variacion,
        motivos: p.motivos,
        nota: p.nota,
        texto: `En ${nombre(p)} tu consumo${porDia ? ' promedio' : ''} fue de ${f(p.valor)} ${unidad}, frente a ${frente}. `
          + 'La diferencia merece una revisión. ¿Cambió el número de personas, el tiempo de uso del aire acondicionado o algún equipo del hogar? '
          + `La factura permite observar ${sube ? 'el aumento' : 'la disminución'}, pero no identifica por sí sola su causa.`,
      };
    });
}
