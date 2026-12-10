import { describe, it, expect } from 'vitest';
import { dimensionarSolar } from './solar';
import { evaluarMadurez } from './madurez';

const datos = {
  kwh: '300', ahorro: 60, hsp: '5', pr: '0.8', cobertura: '100',
  panelW: '500', costoKwp: '4000000', costoMarginal: 1000, fe: 0.22,
};

describe('dimensionarSolar', () => {
  it('dimensiona con el consumo que queda después de las medidas', () => {
    const { resultado: r } = dimensionarSolar(datos);
    // (300 − 60) ÷ (30 × 5 × 0,8) = 240 ÷ 120 = 2 kWp
    expect(r.kwpNecesario).toBeCloseTo(2, 5);
    expect(r.paneles).toBe(4);
    expect(r.kwpSinMedidas).toBeCloseTo(2.5, 5);
  });

  it('calcula inversión y retorno', () => {
    const { resultado: r } = dimensionarSolar(datos);
    expect(r.inversion).toBe(8000000);
    expect(r.ahorroPesos).toBeCloseTo(240000, 2);
    expect(r.retorno).toBeCloseTo(33.33, 2); // meses
  });

  it('informa qué falta', () => {
    const { resultado, faltan } = dimensionarSolar({ ...datos, hsp: '', pr: '1.5' });
    expect(resultado).toBeNull();
    expect(faltan).toEqual(['horas sol pico', 'rendimiento PR entre 0 y 1']);
  });
});

describe('evaluarMadurez', () => {
  it('sin respuestas no hay evaluación', () => {
    expect(evaluarMadurez(Array(6).fill(null))).toBeNull();
  });

  it('evalúa con respuestas parciales', () => {
    const r = evaluarMadurez([2, 2, 2, null, null, null]);
    expect(r.nombreNivel).toBe('Competencia consciente');
    expect(r.completo).toBe(false);
  });

  it('señala la dimensión más débil y su siguiente paso', () => {
    const r = evaluarMadurez([1, 1, 2, 0, 1, 1]);
    expect(r.nivel).toBe(1);
    expect(r.mejora.dimension).toBe('Monitoreo');
    expect(r.mejora.siguiente).toBe('Reviso cuando llega caro');
  });
});