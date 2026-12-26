// Convierte lo que escribe el usuario en número.
// Devuelve null si está vacío, no es número o es negativo.
// Acepta coma decimal: "0,22" → 0.22
export function aNumero(valor) {
  if (valor === null || valor === undefined) return null;
  const texto = String(valor).trim().replace(',', '.');
  if (texto === '') return null;
  const n = Number(texto);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

// Igual, pero admite valores negativos como los ajustes del recibo: "-96,93", "-,12"
export function aNumeroConSigno(valor) {
  const texto = String(valor ?? '').trim();
  const negativo = /^[-−]/.test(texto);
  const n = aNumero(negativo ? texto.slice(1) : texto);
  return negativo && n !== null ? -n : n;
}

// Los recibos imprimen el subsidio en negativo; aquí se guarda sin el signo
export const quitarSigno = (texto) => texto.replace(/^\s*[-−]\s*/, '');

// Campos en pesos: la factura escribe "231.400" y ese punto separa miles, no decimales.
export const quitarMiles = (texto) => texto.replace(/\.(?=\d{3}(?!\d))/g, '');

// Cómo se muestra un valor en pesos mientras no se está editando: 231400 → "231.400"
export function conMiles(valor) {
  const n = aNumeroConSigno(valor);
  return n === null ? valor : new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2, useGrouping: 'always' }).format(n);
}

// Promedio de los valores válidos de una lista (ignora vacíos)
export function promedio(lista) {
  const validos = lista.map(aNumero).filter((n) => n !== null);
  if (validos.length === 0) return null;
  return validos.reduce((a, b) => a + b, 0) / validos.length;
}

const fmtNumero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
const fmtPesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

export const formatoNumero = (n) => (n === null ? '—' : fmtNumero.format(n));
export const formatoPesos = (n) => (n === null ? '—' : fmtPesos.format(n));
// Tiempo de retorno legible
export function formatoRetorno(meses) {
  if (meses === null || meses === undefined) return '—';
  if (meses === 0) return 'Inmediato';
  if (meses < 24) return `${fmtNumero.format(meses)} meses`;
  return `${fmtNumero.format(meses / 12)} años`;
}