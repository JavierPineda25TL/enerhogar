import { describe, it, expect } from 'vitest';
import { kwhEquipo, analizarInventario } from './inventario';

const eq = (id, potencia, horas, nombre = id) =>
  ({ id, nombre, potencia: String(potencia), cantidad: '1', horas: String(horas), uso: '100' });

describe('kwhEquipo', () => {
  it('aire de 1.100 W, 8 h al día, 70 % de uso', () => {
    expect(kwhEquipo({ potencia: '1100', cantidad: '1', horas: '8', uso: '70' })).toBeCloseTo(184.8, 5);
  });
  it('null si faltan horas o pasan de 24', () => {
    expect(kwhEquipo({ potencia: '100', cantidad: '1', horas: '', uso: '100' })).toBeNull();
    expect(kwhEquipo({ potencia: '100', cantidad: '1', horas: '25', uso: '100' })).toBeNull();
  });
});

describe('analizarInventario', () => {
  // kWh: a = 120, b = 60, c = 15, d = 15 → total 210
  const lista = [eq('c', 500, 1), eq('a', 1000, 4), eq('d', 500, 1), eq('b', 1000, 2)];

  it('ordena el Pareto y marca los usos significativos', () => {
    const r = analizarInventario(lista, '');
    expect(r.total).toBe(210);
    expect(r.pareto.map((p) => p.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(r.usos.map((p) => p.id)).toEqual(['a', 'b']);
    expect(r.pareto.at(-1).acumulado).toBeCloseTo(100, 5);
  });

  it('el balance cierra si la diferencia es menor al 10 %', () => {
    expect(analizarInventario(lista, '200').balance.tipo).toBe('cierra');
  });

  it('detecta consumo no explicado', () => {
    const b = analizarInventario(lista, '300').balance;
    expect(b.tipo).toBe('faltante');
    expect(b.diferencia).toBe(90);
  });
});