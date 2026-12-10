import { describe, it, expect } from 'vitest';
import { generarResumen } from './resumen';

const vacio = {
  recibo: { kwh: '' },
  factura: { resultado: null },
  clasificacion: null,
  historial: { suficiente: false },
  medidas: { resumen: { cantidad: 0 }, meta: null },
  solar: { resultado: null },
  madurez: null,
};

describe('generarResumen', () => {
  it('sin datos solo lleva el título', () => {
    expect(generarResumen(vacio)).toBe('EnerHogar — Informe del hogar');
  });

  it('incluye lo que ya está calculado', () => {
    const texto = generarResumen({
      ...vacio,
      recibo: { kwh: '392' },
      clasificacion: { letra: 'D', kwhPersona: 98 },
    });
    expect(texto).toContain('Consumo del periodo: 392 kWh');
    expect(texto).toContain('letra D');
    expect(texto).not.toContain('Clase');
    expect(texto).not.toContain('Energía estimada');
  });

  it('incluye los días y el consumo por día cuando se conocen', () => {
    const texto = generarResumen({ ...vacio, recibo: { kwh: '300' }, dias: 30 });
    expect(texto).toContain('en 30 días (10 kWh por día)');
  });
});