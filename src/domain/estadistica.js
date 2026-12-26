import { promedio, aNumero } from './utilidades';
import { MESES } from './constantes';
import { esLecturaReal, kwhDia, compararPeriodos } from './periodos';

export function desviacion(valores) {
  if (valores.length === 0) return null;
  const m = valores.reduce((a, v) => a + v, 0) / valores.length;
  return Math.sqrt(valores.reduce((a, v) => a + (v - m) ** 2, 0) / valores.length);
}

export function etiquetasMeses(mesRecibo) {
  return Array.from({ length: 12 }, (_, i) => MESES[(mesRecibo - 11 + i + 24) % 12]);
}

// Qué tanto se puede decir según la cantidad de periodos válidos
export function estadoHistorial(n) {
  if (n === 0) return 'vacio';
  if (n <= 2) return 'actual';
  if (n <= 5) return 'corto';
  if (n <= 11) return 'medio';
  return 'anual';
}

// Acepta el formato actual ({ kwh, dias, tipoLectura }) y el antiguo (texto con los kWh)
const normalizar = (p) => (p !== null && typeof p === 'object' ? p : { kwh: p });

const media = (lista) => lista.reduce((a, b) => a + b, 0) / lista.length;

// unidad: 'auto' (kWh/día si todos los periodos tienen días) o 'kwh'
export function analizarHistorial(historial, { mesesBase = 6, unidad = 'auto' } = {}) {
  const validos = historial
    .map(normalizar)
    .map((p, indice) => {
      const kwh = aNumero(p.kwh);
      const dias = aNumero(p.dias);
      return {
        indice,
        kwh,
        dias,
        kwhDia: kwhDia(kwh, dias),
        tipoLectura: p.tipoLectura ?? '',
        real: esLecturaReal(p.tipoLectura),
        motivos: Array.isArray(p.motivos) ? p.motivos : [],
        nota: p.nota ?? '',
      };
    })
    .filter((p) => p.kwh !== null);

  const n = validos.length;
  const puedePorDia = n > 0 && validos.every((p) => p.kwhDia !== null);
  const porDia = puedePorDia && unidad !== 'kwh';

  const puntos = validos.map((p, i) => {
    const valor = porDia ? p.kwhDia : p.kwh;
    const previo = i > 0 ? (porDia ? validos[i - 1].kwhDia : validos[i - 1].kwh) : null;
    return { ...p, valor, variacion: previo ? (valor / previo - 1) * 100 : null };
  });

  const comparacion = n >= 2
    ? { ...compararPeriodos(validos[n - 1], validos[n - 2]).resultado, indiceActual: validos[n - 1].indice, indiceAnterior: validos[n - 2].indice }
    : null;
  const mesesSinDatos = comparacion ? comparacion.indiceActual - comparacion.indiceAnterior - 1 : 0;
  if (mesesSinDatos > 0) {
    const hueco = `Entre los dos hay ${mesesSinDatos} ${mesesSinDatos === 1 ? 'periodo' : 'periodos'} sin datos.`;
    comparacion.aviso = comparacion.aviso ? `${hueco} ${comparacion.aviso}` : hueco;
  }

  const comun = {
    n,
    puntos,
    estado: estadoHistorial(n),
    unidad: porDia ? 'kWh/día' : 'kWh',
    porDia,
    puedePorDia,
    avisoDias: n > 0 && !puedePorDia
      ? 'Completa los días facturados de cada periodo para comparar el consumo por día: así los periodos de distinta duración no llevan a conclusiones falsas.'
      : null,
    excluidos: puntos.filter((p) => !p.real).length,
    comparacion: comparacion && { ...comparacion, mesesSinDatos },
  };

  // Historial de referencia: promedio de los primeros periodos con lectura real
  const reales = puntos.filter((p) => p.real);
  const enBase = reales.slice(0, Math.min(mesesBase, reales.length));
  const lineaBase = enBase.length > 0 ? promedio(enBase.map((p) => p.valor)) : null;

  if (n < 3 || lineaBase === null) {
    return { ...comun, suficiente: false, suficienteControl: false, sinReales: n >= 3 && lineaBase === null };
  }

  const valores = puntos.map((p) => p.valor);

  // Rango habitual: media ± 2 desviaciones
  const m = media(valores);
  const sd = desviacion(valores);
  const ucl = m + 2 * sd;
  const lcl = Math.max(0, m - 2 * sd);
  const fueraDeControl = n >= 6 ? puntos.filter((p) => p.valor > ucl || p.valor < lcl) : [];

  // CUSUM: suma acumulada de (consumo − referencia)
  let acumulado = 0;
  const cusum = puntos.map((p) => {
    acumulado += p.valor - lineaBase;
    return { ...p, acumulado };
  });

  const pico = puntos.reduce((a, b) => (b.valor > a.valor ? b : a));
  const minimo = puntos.reduce((a, b) => (b.valor < a.valor ? b : a));

  // Con 12 periodos: últimos 6 frente a los 6 anteriores
  let anual = null;
  if (n === 12) {
    const anteriores = media(valores.slice(0, 6));
    const recientes = media(valores.slice(6));
    anual = { anteriores, recientes, variacion: anteriores > 0 ? (recientes / anteriores - 1) * 100 : null };
  }

  return {
    ...comun,
    suficiente: true,
    suficienteControl: n >= 6,
    sinReales: false,
    lineaBase,
    mesesEnBase: enBase.length,
    media: m,
    desviacion: sd,
    ucl,
    lcl,
    fueraDeControl,
    cusum,
    pico,
    minimo,
    anual,
  };
}
