import { describe, it, expect } from 'vitest';
import { calcularFactura, compararConRecibo, resolverSubsistencia } from './factura';
import { calcularIndicadores } from './indicadores';
import { PARAMETROS_TARIFARIOS } from './constantes';
import { migrarEstado } from '../state/persistencia';

const recibo = { kwh: '392', cu: '975', estrato: '3', cs: 'baja' };

describe('compararConRecibo', () => {
  it('otros conceptos = total a pagar − valor de la energía', () => {
    const c = compararConRecibo({ estimado: 356898.75, totalPagar: '420000', valorEnergia: '360000', kwh: '392' });
    expect(c.otrosConceptos).toBe(60000);
    expect(c.energiaRecibo).toBe(360000);
    expect(c.costoUnitarioAparente).toBeCloseTo(918.37, 2);
    expect(c.diferenciaEstimacion).toBeCloseTo(3101.25, 2);
    expect(c.aviso).toBeNull(); // menos de 5 %
  });

  it('sin valor de la energía no hay costo unitario aparente ni otros conceptos', () => {
    const c = compararConRecibo({ estimado: 356898.75, totalPagar: '420000', valorEnergia: '', kwh: '392' });
    expect(c.costoUnitarioAparente).toBeNull();
    expect(c.otrosConceptos).toBeNull();
    expect(c.totalPagar).toBe(420000);
  });

  it('avisa si la energía del recibo difiere más de 5 % de la estimación', () => {
    const c = compararConRecibo({ estimado: 100000, totalPagar: '', valorEnergia: '120000', kwh: '100' });
    expect(c.diferenciaPct).toBeCloseTo(20, 5);
    expect(c.aviso).toContain('difiere');
  });
});

describe('calcularFactura con parámetros tarifarios y valores del recibo', () => {
  it('el consumo de subsistencia se toma de los parámetros', () => {
    expect(resolverSubsistencia('baja')).toBe(173);
    expect(resolverSubsistencia('alta', { ...PARAMETROS_TARIFARIOS, subsistenciaAlta: '135' })).toBe(135);
  });

  it('el subsidio escrito por el usuario reemplaza al estimado', () => {
    const { resultado } = calcularFactura({ ...recibo, subsidioRecibo: '20000' });
    // 173 × 975 − 20.000 + 219 × 975
    expect(resultado.total).toBeCloseTo(173 * 975 - 20000 + 219 * 975, 2);
    expect(resultado.deRecibo.subsidio).toBe(true);
    expect(resultado.filas[1].concepto).toBe('Subsidio según tu recibo');
  });

  it('la contribución escrita por el usuario reemplaza a la estimada', () => {
    const { resultado } = calcularFactura({ kwh: '200', cu: '1000', estrato: '5', cs: 'baja', contribucionRecibo: '30000' });
    expect(resultado.total).toBe(230000);
    expect(resultado.deRecibo.contribucion).toBe(true);
  });

  it('cambiar los parámetros tarifarios cambia la factura estimada', () => {
    const normal = calcularFactura(recibo).resultado.total;
    const otro = calcularFactura(recibo, { ...PARAMETROS_TARIFARIOS, subsidio3: '20' }).resultado.total;
    expect(otro).toBeLessThan(normal);
    expect(normal - otro).toBeCloseTo(173 * 975 * 0.05, 2);
  });

  it('un porcentaje inválido en los parámetros se informa como faltante', () => {
    const { resultado, faltan } = calcularFactura(recibo, { ...PARAMETROS_TARIFARIOS, subsidio3: '' });
    expect(resultado).toBeNull();
    expect(faltan[0]).toContain('parámetros tarifarios');
  });

  it('migra el consumo de subsistencia guardado como kWh', () => {
    expect(migrarEstado({ recibo: { cs: '173' } }).recibo.cs).toBe('baja');
    expect(migrarEstado({ recibo: { cs: '130' } }).recibo.cs).toBe('alta');
  });
});

describe('indicadores con el valor de la energía del recibo', () => {
  const base = {
    recibo: { kwh: '392', personas: '4', area: '', ingreso: '3200000', valorEnergia: '' },
    parametros: { fe: '0.22' },
    factura: { total: 356898.75, costoMarginal: 975 },
    historial: { suficiente: false },
  };
  const buscar = (lista, id) => lista.find((i) => i.id === id);

  it('sin valor de energía el costo unitario aparente dice qué falta', () => {
    const ind = buscar(calcularIndicadores(base), 'costo-aparente');
    expect(ind.disponible).toBe(false);
    expect(ind.falta).toEqual(['valor del servicio de energía en el recibo']);
  });

  it('el gasto sobre ingreso usa el valor del recibo si existe', () => {
    const datos = { ...base, recibo: { ...base.recibo, valorEnergia: '320000' } };
    const ind = buscar(calcularIndicadores(datos), 'gasto-ingreso');
    expect(ind.valor).toBeCloseTo(10, 5);
    expect(ind.detalle).toContain('de tu recibo');
    expect(buscar(calcularIndicadores(datos), 'costo-aparente').valor).toBeCloseTo(816.33, 2);
  });
});
