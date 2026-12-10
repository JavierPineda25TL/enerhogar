import { describe, it, expect } from 'vitest';
import { diasEntre, diasPeriodo, kwhDia, compararPeriodos, leerFecha } from './periodos';
import { analizarHistorial, estadoHistorial } from './estadistica';
import { migrarHistorial, migrarEstado, cargarEstado } from '../state/persistencia';

const periodo = (kwh, dias = '', tipoLectura = '') => ({ kwh, dias, tipoLectura, nota: '', motivos: [] });
const vacios = (n) => Array.from({ length: n }, () => periodo(''));

describe('diasEntre', () => {
  it('cuenta los días entre dos fechas', () => {
    expect(diasEntre('2026-01-01', '2026-01-31')).toBe(30);
    expect(diasEntre('2026-02-01', '2026-03-01')).toBe(28);
  });
  it('fechas invertidas o faltantes devuelven null', () => {
    expect(diasEntre('2026-01-31', '2026-01-01')).toBeNull();
    expect(diasEntre('', '2026-01-31')).toBeNull();
    expect(diasEntre('2026-02-30', '2026-03-10')).toBeNull(); // fecha que no existe
  });
  it('interpreta la fecha en hora local, no en UTC', () => {
    const f = leerFecha('2026-01-01');
    expect(f.getDate()).toBe(1);
    expect(f.getMonth()).toBe(0);
  });
  it('los días escritos a mano tienen prioridad sobre las fechas', () => {
    expect(diasPeriodo({ dias: '33', fechaInicio: '2026-01-01', fechaFin: '2026-01-31' })).toBe(33);
    expect(diasPeriodo({ dias: '', fechaInicio: '2026-01-01', fechaFin: '2026-01-31' })).toBe(30);
  });
});

describe('kwhDia', () => {
  it('300 kWh en 30 días y 330 kWh en 33 días son 10 kWh/día', () => {
    expect(kwhDia('300', '30')).toBe(10);
    expect(kwhDia('330', '33')).toBe(10);
  });
  it('180, 196 y 186 kWh en 30, 28 y 31 días son 6, 7 y 6 kWh/día', () => {
    expect(kwhDia('180', '30')).toBe(6);
    expect(kwhDia('196', '28')).toBe(7);
    expect(kwhDia('186', '31')).toBe(6);
  });
  it('un dato faltante devuelve null, nunca 0', () => {
    expect(kwhDia('', '30')).toBeNull();
    expect(kwhDia('300', '')).toBeNull();
    expect(kwhDia('300', '0')).toBeNull();
  });
});

describe('compararPeriodos', () => {
  it('mismo consumo diario con periodos de distinta duración: variación 0 %', () => {
    const { resultado: r } = compararPeriodos({ kwh: '330', dias: '33' }, { kwh: '300', dias: '30' });
    expect(r.variacionKwhDia).toBeCloseTo(0, 10);
    expect(r.variacionKwh).toBeCloseTo(10, 10);
    expect(r.diferenciaDias).toBe(3);
    expect(r.nombre).toBe('Variación del consumo facturado');
  });
  it('avisa cuando la duración difiere en más de 3 días', () => {
    const { resultado: r } = compararPeriodos({ kwh: '350', dias: '35' }, { kwh: '300', dias: '30' });
    expect(r.duracionDistinta).toBe(true);
    expect(r.aviso).toContain('distinta duración');
  });
  it('sin días no hay variación por día', () => {
    const { resultado: r } = compararPeriodos({ kwh: '330' }, { kwh: '300' });
    expect(r.variacionKwhDia).toBeNull();
    expect(r.aviso).toContain('días facturados');
  });
  it('dice qué falta', () => {
    const { resultado, faltan } = compararPeriodos({ kwh: '' }, { kwh: '300' });
    expect(resultado).toBeNull();
    expect(faltan).toEqual(['consumo del periodo actual']);
  });
});

describe('analizarHistorial con días facturados', () => {
  it('usa kWh/día cuando todos los periodos tienen días', () => {
    const a = analizarHistorial([...vacios(9), periodo('180', '30'), periodo('196', '28'), periodo('186', '31')]);
    expect(a.porDia).toBe(true);
    expect(a.unidad).toBe('kWh/día');
    expect(a.puntos.map((p) => p.valor)).toEqual([6, 7, 6]);
    expect(a.lineaBase).toBeCloseTo(19 / 3, 10);
  });
  it('sin días completos analiza en kWh y avisa', () => {
    const a = analizarHistorial([...vacios(9), periodo('180', '30'), periodo('196'), periodo('186', '31')]);
    expect(a.porDia).toBe(false);
    expect(a.avisoDias).toContain('días facturados');
  });
  it('se puede forzar el análisis en kWh', () => {
    const a = analizarHistorial([...vacios(10), periodo('300', '30'), periodo('330', '33')], { unidad: 'kwh' });
    expect(a.unidad).toBe('kWh');
    expect(a.comparacion.variacionKwhDia).toBeCloseTo(0, 10);
  });
  it('un periodo estimado se muestra pero no entra en la referencia', () => {
    const a = analizarHistorial([...vacios(8), periodo('100'), periodo('900', '', 'estimada'), periodo('200'), periodo('300')]);
    expect(a.n).toBe(4);
    expect(a.excluidos).toBe(1);
    expect(a.lineaBase).toBe(200);
    expect(a.mesesEnBase).toBe(3);
  });
  it('solo con lecturas estimadas no hay referencia', () => {
    const est = (k) => periodo(k, '', 'promedio');
    const a = analizarHistorial([...vacios(9), est('100'), est('200'), est('300')]);
    expect(a.suficiente).toBe(false);
    expect(a.sinReales).toBe(true);
  });
  it('estado del historial según la cantidad de periodos', () => {
    expect(estadoHistorial(0)).toBe('vacio');
    expect(estadoHistorial(2)).toBe('actual');
    expect(estadoHistorial(4)).toBe('corto');
    expect(estadoHistorial(8)).toBe('medio');
    expect(estadoHistorial(12)).toBe('anual');
  });
  it('con 12 periodos compara los últimos 6 con los 6 anteriores', () => {
    const a = analizarHistorial([...Array.from({ length: 6 }, () => periodo('100')), ...Array.from({ length: 6 }, () => periodo('110'))]);
    expect(a.estado).toBe('anual');
    expect(a.anual.variacion).toBeCloseTo(10, 10);
  });
});

describe('migración del estado guardado', () => {
  it('convierte el historial antiguo de textos sin perder valores', () => {
    const antiguo = ['300', '', '320', ...Array(9).fill('')];
    const h = migrarHistorial(antiguo);
    expect(h).toHaveLength(12);
    expect(h[0]).toEqual({ kwh: '300', dias: '', tipoLectura: '', nota: '', motivos: [] });
    expect(h[2].kwh).toBe('320');
    expect(h[1].kwh).toBe('');
  });
  it('carga un estado de la versión anterior completo', () => {
    const v1 = { recibo: { kwh: '392', cs: '173' }, historial: [...Array(11).fill(''), '392'], inventario: [] };
    const e = migrarEstado(v1);
    expect(e.historial[11].kwh).toBe('392');
    expect(e.recibo.kwh).toBe('392');
    expect(e.recibo.fechaInicio).toBe('');
  });
  it('un texto dañado arranca con el estado vacío', () => {
    expect(cargarEstado('{no es json').recibo.kwh).toBe('');
    expect(cargarEstado(null).historial).toHaveLength(12);
  });
});
