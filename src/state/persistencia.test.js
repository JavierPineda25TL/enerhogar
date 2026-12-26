import { describe, it, expect } from 'vitest';
import { exportarDatos, importarDatos, migrarEstado, VERSION_ESQUEMA } from './persistencia';
import { hogarReducer } from './hogarReducer';
import { ESTADO_INICIAL } from '../domain/constantes';
import { GLOSARIO, buscarTermino } from '../domain/glosario';

const lleno = [
  { tipo: 'ACTUALIZAR_RECIBO', campo: 'kwh', valor: '300' },
  { tipo: 'ACTUALIZAR_RECIBO', campo: 'dias', valor: '30' },
  { tipo: 'ACTUALIZAR_HISTORIAL', indice: 10, campo: 'kwh', valor: '280' },
  { tipo: 'ACTUALIZAR_PARAMETRO', campo: 'subsidio3', valor: '14' },
].reduce(hogarReducer, ESTADO_INICIAL);

describe('exportar e importar mis datos', () => {
  it('exportar y luego importar devuelve el mismo estado', () => {
    const texto = exportarDatos(lleno, '2026-12-08T00:00:00.000Z');
    const r = importarDatos(texto);
    expect(r.ok).toBe(true);
    expect(r.estado).toEqual(lleno);
  });

  it('el archivo lleva el esquema y la versión', () => {
    const datos = JSON.parse(exportarDatos(lleno));
    expect(datos.esquema).toBe('enerhogar');
    expect(datos.version).toBe(VERSION_ESQUEMA);
  });

  it('rechaza un JSON inválido sin romper el estado', () => {
    const r = importarDatos('{esto no es json');
    expect(r.ok).toBe(false);
    expect(r.error).toContain('JSON');
    // La interfaz solo despacha REEMPLAZAR_ESTADO si ok es true: el estado sigue igual
    const estado = r.ok ? hogarReducer(lleno, { tipo: 'REEMPLAZAR_ESTADO', estado: r.estado }) : lleno;
    expect(estado).toBe(lleno);
  });

  it('rechaza un JSON que no tiene datos de la app', () => {
    expect(importarDatos('[1, 2, 3]').ok).toBe(false);
    expect(importarDatos('{"hola": "mundo"}').ok).toBe(false);
    expect(importarDatos('null').ok).toBe(false);
  });

  it('rechaza archivos de una versión más nueva', () => {
    const r = importarDatos(JSON.stringify({ esquema: 'enerhogar', version: 99, estado: lleno }));
    expect(r.ok).toBe(false);
  });

  it('migra un estado antiguo al importarlo', () => {
    const r = importarDatos(JSON.stringify({ recibo: { kwh: '350', cs: '130' }, historial: [...Array(11).fill(''), '350'] }));
    expect(r.ok).toBe(true);
    expect(r.estado.historial[11].kwh).toBe('350');
    expect(r.estado.recibo.cs).toBe('alta');
  });
});

describe('glosario', () => {
  it('tiene los términos básicos del recibo', () => {
    ['kwh', 'kw', 'kvarh', 'cop', 'cu', 'subsistencia', 'subsidio', 'contribucion', 'lectura-real', 'lectura-estimada', 'refacturacion', 'otros-conceptos']
      .forEach((id) => expect(buscarTermino(id)).not.toBeNull());
  });
  it('aclara que kW no es lo mismo que kWh', () => {
    expect(buscarTermino('kw').definicion).toContain('no es lo mismo que kWh');
  });
  it('no hay términos repetidos', () => {
    expect(new Set(GLOSARIO.map((t) => t.id)).size).toBe(GLOSARIO.length);
  });
});

describe('nombre anterior de la app', () => {
  it('acepta archivos exportados como lupa-energetica', () => {
    const r = importarDatos(JSON.stringify({ esquema: 'lupa-energetica', version: 2, estado: { recibo: { kwh: '200' } } }));
    expect(r.ok).toBe(true);
    expect(r.estado.recibo.kwh).toBe('200');
  });
});

describe('casa en 3D', () => {
  it('los datos guardados antes de que existiera reciben la casa inicial', () => {
    expect(migrarEstado({ recibo: {} }).casa).toEqual(ESTADO_INICIAL.casa);
  });
  it('descarta lo que no tiene la forma esperada', () => {
    const { casa } = migrarEstado({ casa: { ancho: 9, ubicacion: ['x', 1], paneles: ['frente:0:0', 3], extra: 1 } });
    expect(casa).toEqual({ ...ESTADO_INICIAL.casa, ancho: '9', paneles: ['frente:0:0'] });
  });
});
