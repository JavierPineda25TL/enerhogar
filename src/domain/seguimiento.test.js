import { describe, it, expect } from 'vitest';
import { evaluarAccion, describirVariaciones, mesDelPeriodo, AVISO_COINCIDENCIA } from './seguimiento';
import { analizarHistorial } from './estadistica';
import { hogarReducer } from '../state/hogarReducer';
import { ESTADO_INICIAL } from './constantes';
import { migrarEstado } from '../state/persistencia';

const periodo = (kwh, dias = '', tipoLectura = '') => ({ kwh, dias, tipoLectura, nota: '', motivos: [] });
const vacios = (n) => Array.from({ length: n }, () => periodo(''));

// Diciembre de 2026 es el periodo 11; julio es el 6
const historial = [
  ...vacios(6),
  periodo('180', '30'), // jul: 6 kWh/día
  periodo('186', '31'), // ago: 6
  periodo('180', '30'), // sep: mes de la acción (no se usa)
  periodo('155', '31'), // oct: 5
  periodo('150', '30'), // nov: 5
  periodo('155', '31'), // dic: 5
];
const cuando = { mesFinal: 11, anioFinal: 2026 };

describe('evaluarAccion', () => {
  it('compara el kWh/día promedio antes y después de la fecha', () => {
    const { resultado: r } = evaluarAccion(historial, '2026-09-15', cuando);
    expect(r.antes).toBe(6);
    expect(r.despues).toBe(5);
    expect(r.periodosAntes).toBe(2);
    expect(r.periodosDespues).toBe(3);
    expect(r.variacionPct).toBeCloseTo(-16.67, 2);
    expect(r.aviso).toBe(AVISO_COINCIDENCIA);
  });

  it('sin periodos posteriores dice qué falta', () => {
    const { resultado, faltan } = evaluarAccion(historial, '2026-12-10', cuando);
    expect(resultado).toBeNull();
    expect(faltan).toEqual(['al menos un periodo con lectura real y días facturados después de la acción']);
  });

  it('los periodos estimados no cuentan', () => {
    const h = historial.map((p, i) => (i >= 9 ? { ...p, tipoLectura: 'estimada' } : p));
    const { faltan } = evaluarAccion(h, '2026-09-15', cuando);
    expect(faltan[0]).toContain('después');
  });

  it('sin fecha no se evalúa', () => {
    expect(evaluarAccion(historial, '', cuando).faltan).toEqual(['fecha de la acción']);
  });
});

describe('describirVariaciones', () => {
  it('pregunta en lugar de afirmar causas (mensaje modelo)', () => {
    // enero, febrero y marzo: 6, 7 y 6 kWh/día; el recibo es de marzo (mes 2)
    const a = analizarHistorial([...vacios(9), periodo('180', '30'), periodo('196', '28'), periodo('186', '31')]);
    const mensajes = describirVariaciones(a, 2);
    expect(mensajes).toHaveLength(2);
    expect(mensajes[0].texto).toBe(
      'En febrero tu consumo promedio fue de 7 kWh por día, frente a 6 kWh por día en enero y marzo. '
      + 'La diferencia merece una revisión. ¿Cambió el número de personas, el tiempo de uso del aire acondicionado o algún equipo del hogar? '
      + 'La factura permite observar el aumento, pero no identifica por sí sola su causa.',
    );
    expect(mensajes[1].texto).toContain('la disminución');
  });

  it('variaciones menores al 10 % no generan mensaje', () => {
    const a = analizarHistorial([...vacios(10), periodo('300', '30'), periodo('310', '30')]);
    expect(describirVariaciones(a, 2)).toHaveLength(0);
  });

  it('ubica el mes del calendario de cada periodo', () => {
    expect(mesDelPeriodo(11, 2)).toBe(2);
    expect(mesDelPeriodo(0, 2)).toBe(3); // 11 periodos antes de marzo: abril del año anterior
  });
});

describe('acciones en el reducer', () => {
  it('agrega, edita y quita acciones por id', () => {
    const accion = { id: 'a1', medidaId: 'led', descripcion: 'Cambié los bombillos', fecha: '2026-09-15', costo: '' };
    let e = hogarReducer(ESTADO_INICIAL, { tipo: 'AGREGAR_ACCION', accion });
    expect(e.acciones).toHaveLength(1);
    e = hogarReducer(e, { tipo: 'EDITAR_ACCION', id: 'a1', campo: 'costo', valor: '40000' });
    expect(e.acciones[0].costo).toBe('40000');
    expect(e.acciones[0].descripcion).toBe('Cambié los bombillos');
    e = hogarReducer(e, { tipo: 'QUITAR_ACCION', id: 'a1' });
    expect(e.acciones).toEqual([]);
  });

  it('guarda el contexto declarado de un periodo', () => {
    let e = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_HISTORIAL', indice: 5, campo: 'motivos', valor: ['personas'] });
    e = hogarReducer(e, { tipo: 'ACTUALIZAR_HISTORIAL', indice: 5, campo: 'nota', valor: 'Llegó un familiar' });
    expect(e.historial[5].motivos).toEqual(['personas']);
    expect(e.historial[5].nota).toBe('Llegó un familiar');
  });

  it('un estado sin acciones se migra con la lista vacía', () => {
    expect(migrarEstado({ recibo: {} }).acciones).toEqual([]);
    expect(migrarEstado({ acciones: [null, { id: 'x' }] }).acciones).toEqual([{ id: 'x' }]);
  });
});
