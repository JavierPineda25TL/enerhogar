// Radiación en un solo tono, de claro a oscuro. De 0 a 1 kW/m², el sol pleno de referencia.
export const ESCALA_RADIACION = ['#fdf1d8', '#f9d58d', '#f0a63c', '#d06f14', '#9a4108'];

const canales = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function colorRadiacion(kwm2) {
  const t = Math.min(1, Math.max(0, kwm2)) * (ESCALA_RADIACION.length - 1);
  const i = Math.min(ESCALA_RADIACION.length - 2, Math.floor(t));
  const a = canales(ESCALA_RADIACION[i]);
  const b = canales(ESCALA_RADIACION[i + 1]);
  return `#${a.map((v, k) => Math.round(v + (b[k] - v) * (t - i)).toString(16).padStart(2, '0')).join('')}`;
}
