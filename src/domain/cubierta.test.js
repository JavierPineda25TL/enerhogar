import { describe, it, expect } from 'vitest';
import {
  CASA_INICIAL, area, celdasCubierta, celdasParaConsumo, construirCasa, mejoresCeldas, rumbo, tamanoPanel,
} from './cubierta';

const casa = { ...CASA_INICIAL, ancho: '10', fondo: '10', altura: '3', inclinacion: '20' };

describe('construirCasa', () => {
  it('parte un techo de dos caídas en dos caras opuestas', () => {
    const m = construirCasa(casa); // frente al sur
    expect(m.caras.map((c) => rumbo(c.azimut))).toEqual(['sur', 'norte']);
    expect(m.caras.map((c) => area(c.poligono))).toEqual([50, 50]);
    expect(m.alturaEn([5, 0])).toBeCloseTo(3);
    expect(m.alturaEn([5, 5])).toBeCloseTo(3 + 5 * Math.tan((20 * Math.PI) / 180));
  });

  it('las caras cubren toda la planta en cualquier techo', () => {
    for (const techo of ['plana', 'una', 'dos', 'cuatro']) {
      const m = construirCasa({ ...casa, techo });
      expect(m.caras.reduce((s, c) => s + area(c.poligono), 0)).toBeCloseTo(100, 5);
    }
  });

  it('gira con el frente y conserva los puntos al ir y volver', () => {
    const m = construirCasa({ ...casa, frente: '90' });
    expect(m.caras.map((c) => rumbo(c.azimut))).toEqual(['oriente', 'occidente']);
    const [x, y] = m.aMundo([5, 0]); // centro de la fachada
    expect([x, y].map((n) => Math.round(n) || 0)).toEqual([5, 0]);
    expect(m.aLocal([x, y])[1]).toBeCloseTo(0);
  });

  it('usa valores seguros cuando un campo está vacío', () => {
    expect(construirCasa({ ...casa, ancho: '' }).ancho).toBe(8);
  });
});

describe('celdasCubierta', () => {
  it('el tamaño del panel sigue la misma eficiencia del dimensionamiento', () => {
    const p = tamanoPanel('550');
    expect(p.ancho * p.largo).toBeCloseTo(0.55 / 0.21, 5);
  });

  it('coloca paneles completos dentro de la cubierta', () => {
    const m = construirCasa(casa);
    const celdas = celdasCubierta(m, casa, '550');
    // 10 m de alero: 8 columnas de 1,13 m; 5,32 m de caída: 2 filas de 2,31 m; dos caras
    expect(celdas).toHaveLength(32);
    for (const c of celdas) {
      for (const [x, y] of c.esquinas) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(5);
    }
  });

  it('en las caras triangulares de cuatro caídas caben menos', () => {
    const cuatro = { ...casa, techo: 'cuatro' };
    const n = celdasCubierta(construirCasa(cuatro), cuatro, '550').length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(32);
  });

  it('elige las celdas de más energía', () => {
    const celdas = celdasCubierta(construirCasa(casa), casa, '550');
    const elegidas = mejoresCeldas(celdas, (c) => (c.cara === 'atras' ? 100 : 80), 5);
    expect(elegidas.map((c) => c.cara)).toEqual(Array(5).fill('atras'));
  });

  it('coloca los paneles que pide el consumo y avisa si no caben', () => {
    const celdas = celdasCubierta(construirCasa(casa), casa, '550');
    const rinde = (c) => (c.cara === 'frente' ? 70 : 60);
    expect(celdasParaConsumo(celdas, rinde, 210)).toMatchObject({ elegidas: { length: 3 }, alcanza: true });
    expect(celdasParaConsumo(celdas, rinde, 211).elegidas).toHaveLength(4);
    expect(celdasParaConsumo(celdas, rinde, 0).elegidas).toHaveLength(0);
    expect(celdasParaConsumo(celdas, rinde, 9999)).toMatchObject({ elegidas: { length: 32 }, alcanza: false });
  });
});
