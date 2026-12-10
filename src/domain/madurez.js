import { MATRIZ, NIVELES_COMPETENCIA, RECOMENDACIONES_NIVEL } from './constantes';

export function evaluarMadurez(respuestas) {
  const contestadas = respuestas
    .map((valor, indice) => ({ indice, valor }))
    .filter((r) => r.valor !== null && r.valor !== undefined);

  if (contestadas.length === 0) return null;

  const promedio = contestadas.reduce((a, r) => a + r.valor, 0) / contestadas.length;
  const nivel = promedio < 1 ? 0 : promedio < 2 ? 1 : promedio < 3 ? 2 : 3;

  // La dimensión más débil es por donde conviene empezar
  const debil = contestadas.reduce((a, b) => (b.valor < a.valor ? b : a));
  const dim = MATRIZ[debil.indice];

  return {
    promedio,
    nivel,
    nombreNivel: NIVELES_COMPETENCIA[nivel],
    recomendacion: RECOMENDACIONES_NIVEL[nivel],
    contestadas: contestadas.length,
    completo: contestadas.length === respuestas.length,
    mejora: debil.valor < 4
      ? { dimension: dim.dimension, actual: dim.niveles[debil.valor], siguiente: dim.niveles[debil.valor + 1] }
      : null,
  };
}