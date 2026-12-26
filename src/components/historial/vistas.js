export const COLORES = { actual: 'var(--verde)', serie: 'var(--petroleo-claro)', base: 'var(--tinta)', media: 'var(--tinta)', limite: 'var(--rojo)', borde: 'var(--suave)', cero: 'var(--suave)' };

export function configurarVista(a, vista) {
  const noReales = new Set(a.puntos.filter((p) => !p.real).map((p) => p.indice));
  const comun = { noReales, unidad: a.unidad };

  if (vista === 'cusum') {
    return {
      ...comun,
      nombreSerie: `Diferencia acumulada (${a.unidad})`,
      valores: a.cusum.map((p) => ({ indice: p.indice, valor: p.acumulado })),
      refs: [{ valor: 0, nombre: 'Cero', corto: 'Cero', color: COLORES.cero, guion: '4 4' }],
      barras: false, desdeCero: false, fuera: new Set(),
    };
  }
  if (vista === 'control') {
    return {
      ...comun,
      nombreSerie: `Consumo (${a.unidad})`,
      valores: a.puntos,
      refs: [
        { valor: a.media, nombre: 'Promedio', corto: 'Promedio', color: COLORES.media, guion: '' },
        { valor: a.ucl, nombre: 'Límite superior del rango habitual', corto: 'Máx. habitual', color: COLORES.borde, guion: '6 4' },
        { valor: a.lcl, nombre: 'Límite inferior del rango habitual', corto: 'Mín. habitual', color: COLORES.borde, guion: '6 4' },
      ],
      banda: { desde: a.lcl, hasta: a.ucl },
      barras: false, desdeCero: false,
      fuera: new Set(a.fueraDeControl.map((p) => p.indice)),
    };
  }
  return {
    ...comun,
    nombreSerie: `Consumo (${a.unidad})`,
    valores: a.puntos,
    refs: [{ valor: a.lineaBase, nombre: `Historial de referencia (${a.mesesEnBase} periodos)`, corto: 'Referencia', color: COLORES.base, guion: '6 4' }],
    barras: true, desdeCero: true, fuera: new Set(),
  };
}
