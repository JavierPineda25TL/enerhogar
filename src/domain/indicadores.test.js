import { describe, it, expect } from 'vitest';
import { calcularIndicadores } from './indicadores';

const sinHistorial = { suficiente: false };
const buscar = (lista, id) => lista.find((i) => i.id === id);

const base = {
  recibo: { kwh: '392', personas: '4', area: '', ingreso: '' },
  parametros: { fe: '0.22' },
  factura: { total: 356898.75, costoMarginal: 975 },
  historial: sinHistorial,
};

describe('calcularIndicadores', () => {
  it('consumo por persona: los umbrales son contexto, sin valoración', () => {
    const ind = buscar(calcularIndicadores(base), 'per-capita');
    expect(ind.valor).toBe(98);
    expect(ind.anual).toBe(1176);
    expect(ind.nivel).toBeNull();
    expect(ind.detalle).toContain('contexto');
  });

  it('gasto sobre ingreso mayor a 10 % es riesgo', () => {
    const datos = { ...base, recibo: { ...base.recibo, ingreso: '3200000' } };
    const ind = buscar(calcularIndicadores(datos), 'gasto-ingreso');
    expect(ind.valor).toBeCloseTo(11.15, 2);
    expect(ind.nivel.tono).toBe('malo');
  });

  it('huella de carbono con el factor de emisión', () => {
    const ind = buscar(calcularIndicadores(base), 'huella');
    expect(ind.valor).toBeCloseTo(86.24, 2);
  });

  it('mes frente a la línea base', () => {
    const datos = { ...base, recibo: { ...base.recibo, kwh: '385' }, historial: { suficiente: true, lineaBase: 350, mesesEnBase: 6 } };
    const ind = buscar(calcularIndicadores(datos), 'linea-base');
    expect(ind.valor).toBeCloseTo(10, 5);
    expect(ind.nivel.tono).toBe('malo');
  });

  it('indica qué falta cuando no se puede calcular', () => {
    const lista = calcularIndicadores(base);
    const intensidad = buscar(lista, 'intensidad');
    expect(intensidad.disponible).toBe(false);
    expect(intensidad.falta).toEqual(['área de la vivienda']);
    expect(buscar(lista, 'gasto-ingreso').falta).toEqual(['ingreso mensual']);
  });
});