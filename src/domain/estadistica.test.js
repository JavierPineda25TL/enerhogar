import { describe, it, expect } from 'vitest';
import { analizarHistorial, etiquetasMeses, desviacion } from './estadistica';

const vacios = (n) => Array(n).fill('');

describe('etiquetasMeses', () => {
  it('termina en el mes del recibo', () => {
    const e = etiquetasMeses(11); // recibo de diciembre
    expect(e[0]).toBe('Ene');
    expect(e[11]).toBe('Dic');
  });
  it('da la vuelta al año', () => {
    const e = etiquetasMeses(0); // recibo de enero
    expect(e[11]).toBe('Ene');
    expect(e[0]).toBe('Feb');
  });
});

describe('desviacion', () => {
  it('calcula la desviación poblacional', () => {
    expect(desviacion([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
  });
});

describe('analizarHistorial', () => {
  it('no analiza con menos de 3 meses', () => {
    const a = analizarHistorial(['300', '320', ...vacios(10)]);
    expect(a.suficiente).toBe(false);
  });

  it('línea base con 3 meses y meses vacíos en medio', () => {
    const a = analizarHistorial(['100', '', '200', '', '300', ...vacios(7)]);
    expect(a.lineaBase).toBe(200);
    expect(a.mesesEnBase).toBe(3);
    expect(a.suficienteControl).toBe(false);
  });

  it('detecta un mes fuera de control', () => {
    const a = analizarHistorial([...Array(11).fill('300'), '500']);
    expect(a.fueraDeControl).toHaveLength(1);
    expect(a.fueraDeControl[0].valor).toBe(500);
  });

  it('CUSUM acumula el exceso sobre la línea base', () => {
    const a = analizarHistorial([...Array(6).fill('100'), '120', '120', ...vacios(4)]);
    expect(a.lineaBase).toBe(100);
    expect(a.cusum.at(-1).acumulado).toBe(40);
  });
});