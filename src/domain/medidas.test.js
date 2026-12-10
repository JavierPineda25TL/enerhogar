import { describe, it, expect } from 'vitest';
import { calcularMedidas, rangoAhorro } from './medidas';

const equipos = [
  { id: 'a', nombre: 'Aire acondicionado convencional', kwh: 200 },
  { id: 'n', nombre: 'Nevera', kwh: 50 },
  { id: 't', nombre: 'Televisor', kwh: 20 },
];

const base = {
  equipos, activas: [], costos: {}, costoMarginal: 975, fe: 0.22,
  kwhRecibo: 320, lineaBase: 300, meta: 10,
};

describe('calcularMedidas', () => {
  it('solo ofrece las medidas que aplican a los equipos', () => {
    const { disponibles } = calcularMedidas(base);
    const ids = disponibles.map((m) => m.id);
    expect(ids).toContain('inverter');
    expect(ids).toContain('nevera-a');
    expect(ids).not.toContain('standby');
    expect(ids).not.toContain('led');
  });

  it('combina las medidas en cadena, no las suma', () => {
    const r = calcularMedidas({ ...base, activas: ['termostato', 'menos-horas-aire'] });
    // 200 × (1 − 0,85 × 0,75) = 72,5 (la suma simple daría 80)
    expect(r.resumen.ahorro).toBeCloseTo(72.5, 5);
    expect(r.resumen.ahorroPesos).toBeCloseTo(70687.5, 2);
  });

  it('calcula el retorno con el costo cotizado', () => {
    const r = calcularMedidas({ ...base, activas: ['inverter'], costos: { inverter: '2340000' } });
    // 200 × 0,4 = 80 kWh × $975 = $78.000 al mes
    expect(r.resumen.retorno).toBeCloseTo(30, 5);
  });

  it('sin costo cotizado no hay retorno', () => {
    const r = calcularMedidas({ ...base, activas: ['inverter'] });
    expect(r.resumen.costoCompleto).toBe(false);
    expect(r.resumen.retorno).toBeNull();
  });

  it('evalúa la meta sobre la línea base', () => {
    const r = calcularMedidas({ ...base, activas: ['termostato', 'menos-horas-aire'] });
    expect(r.meta.objetivo).toBe(270);        // 300 − 10 %
    expect(r.meta.proyectado).toBeCloseTo(247.5, 5); // 320 − 72,5
    expect(r.meta.alcanza).toBe(true);
  });

  it('clasifica el ahorro según la tabla de la Clase 3', () => {
    expect(rangoAhorro(10).nombre).toBe('Bajo costo');
    expect(rangoAhorro(22).nombre).toBe('Costo moderado, esfuerzo significativo');
  });
});