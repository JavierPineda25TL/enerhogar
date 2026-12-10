import { describe, it, expect } from 'vitest';
import { hogarReducer } from './hogarReducer';
import { ESTADO_INICIAL } from '../domain/constantes';

describe('hogarReducer', () => {
  it('actualiza un campo del recibo sin tocar los demás', () => {
    const nuevo = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_RECIBO', campo: 'kwh', valor: '250' });
    expect(nuevo.recibo.kwh).toBe('250');
    expect(nuevo.recibo.cs).toBe('baja');
    expect(ESTADO_INICIAL.recibo.kwh).toBe(''); // el estado original no se modifica
  });

  it('reinicia al estado vacío', () => {
    const lleno = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_RECIBO', campo: 'kwh', valor: '250' });
    expect(hogarReducer(lleno, { tipo: 'REINICIAR' })).toEqual(ESTADO_INICIAL);
  });

  it('el consumo del mes se copia al último periodo del historial', () => {
    const nuevo = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_RECIBO', campo: 'kwh', valor: '390' });
    expect(nuevo.historial[11].kwh).toBe('390');
  });

  it('el último periodo del historial se copia al consumo del recibo', () => {
    const nuevo = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_HISTORIAL', indice: 11, valor: '410' });
    expect(nuevo.recibo.kwh).toBe('410');
  });

  it('un periodo anterior no cambia el consumo del recibo', () => {
    const nuevo = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_HISTORIAL', indice: 3, valor: '350' });
    expect(nuevo.historial[3].kwh).toBe('350');
    expect(nuevo.recibo.kwh).toBe('');
  });

  it('sincroniza días y tipo de lectura en ambos sentidos', () => {
    let e = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_RECIBO', campo: 'dias', valor: '31' });
    expect(e.historial[11].dias).toBe('31');
    e = hogarReducer(e, { tipo: 'ACTUALIZAR_HISTORIAL', indice: 11, campo: 'tipoLectura', valor: 'estimada' });
    expect(e.recibo.tipoLectura).toBe('estimada');
    e = hogarReducer(e, { tipo: 'ACTUALIZAR_HISTORIAL', indice: 4, campo: 'dias', valor: '29' });
    expect(e.recibo.dias).toBe('31');
    expect(e.historial[4].dias).toBe('29');
  });

  it('las fechas del recibo no tocan el historial', () => {
    const e = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_RECIBO', campo: 'fechaInicio', valor: '2026-01-01' });
    expect(e.recibo.fechaInicio).toBe('2026-01-01');
    expect(e.historial).toBe(ESTADO_INICIAL.historial);
  });

    it('agrega, edita y quita equipos por id', () => {
    const equipo = { id: 'x1', nombre: 'Nevera', potencia: '180', cantidad: '1', horas: '24', uso: '40' };
    let e = hogarReducer(ESTADO_INICIAL, { tipo: 'AGREGAR_EQUIPO', equipo });
    expect(e.inventario).toHaveLength(1);

    e = hogarReducer(e, { tipo: 'EDITAR_EQUIPO', id: 'x1', campo: 'horas', valor: '20' });
    expect(e.inventario[0].horas).toBe('20');
    expect(e.inventario[0].potencia).toBe('180');

    e = hogarReducer(e, { tipo: 'QUITAR_EQUIPO', id: 'x1' });
    expect(e.inventario).toHaveLength(0);
  });

  it('editar un id que no existe no cambia nada', () => {
    const equipo = { id: 'x1', nombre: 'TV', potencia: '100', cantidad: '1', horas: '5', uso: '100' };
    const e = hogarReducer(ESTADO_INICIAL, { tipo: 'AGREGAR_EQUIPO', equipo });
    const igual = hogarReducer(e, { tipo: 'EDITAR_EQUIPO', id: 'otro', campo: 'horas', valor: '9' });
    expect(igual.inventario[0].horas).toBe('5');
  });

    it('marca y desmarca una medida', () => {
    let e = hogarReducer(ESTADO_INICIAL, { tipo: 'ALTERNAR_MEDIDA', id: 'termostato' });
    expect(e.medidasActivas).toEqual(['termostato']);
    e = hogarReducer(e, { tipo: 'ALTERNAR_MEDIDA', id: 'termostato' });
    expect(e.medidasActivas).toEqual([]);
  });

  it('guarda el costo cotizado de una medida', () => {
    const e = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_COSTO_MEDIDA', id: 'inverter', valor: '2300000' });
    expect(e.costosMedidas.inverter).toBe('2300000');
  });

    it('actualiza un dato del sistema solar', () => {
    const e = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_SOLAR', campo: 'hsp', valor: '5,2' });
    expect(e.solar.hsp).toBe('5,2');
    expect(e.solar.pr).toBe('0.8');
  });

  it('responde una dimensión de la matriz de madurez', () => {
    const e = hogarReducer(ESTADO_INICIAL, { tipo: 'ACTUALIZAR_MADUREZ', indice: 2, valor: 3 });
    expect(e.madurez).toEqual([null, null, 3, null, null, null]);
  });

});

