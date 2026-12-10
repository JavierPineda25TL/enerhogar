import { describe, it, expect } from 'vitest';
import { aNumero, promedio } from './utilidades';
import { calcularFactura } from './factura';
import { clasificarHogar } from './clasificacion';

describe('aNumero', () => {
  it('convierte texto válido', () => {
    expect(aNumero('392')).toBe(392);
    expect(aNumero('0,22')).toBe(0.22);
    expect(aNumero(' 15 ')).toBe(15);
  });
  it('rechaza vacíos, texto y negativos', () => {
    expect(aNumero('')).toBeNull();
    expect(aNumero('abc')).toBeNull();
    expect(aNumero('-5')).toBeNull();
    expect(aNumero(undefined)).toBeNull();
  });
});

describe('promedio', () => {
  it('ignora los meses vacíos', () => {
    expect(promedio(['300', '', '400', ''])).toBe(350);
  });
  it('devuelve null sin datos', () => {
    expect(promedio(['', ''])).toBeNull();
  });
});

describe('calcularFactura', () => {
  it('estrato 3 con excedente: subsidio 15 % solo en subsistencia', () => {
    const { resultado } = calcularFactura({ kwh: '392', cu: '975', estrato: '3', cs: '173' });
    // 173×975×0,85 + 219×975 = 143.373,75 + 213.525
    expect(resultado.total).toBeCloseTo(356898.75, 2);
    expect(resultado.costoMarginal).toBe(975);
  });

  it('estrato 1 dentro de subsistencia: subsidio del 60 %', () => {
    const { resultado } = calcularFactura({ kwh: '150', cu: '1000', estrato: '1', cs: '173' });
    expect(resultado.total).toBeCloseTo(60000, 2);
    expect(resultado.costoMarginal).toBeCloseTo(400, 2);
  });

  it('estrato 4 paga el costo unitario completo', () => {
    const { resultado } = calcularFactura({ kwh: '300', cu: '900', estrato: '4', cs: '173' });
    expect(resultado.total).toBe(270000);
  });

  it('estrato 5 paga 20 % de contribución', () => {
    const { resultado } = calcularFactura({ kwh: '200', cu: '1000', estrato: '5', cs: '173' });
    expect(resultado.total).toBeCloseTo(240000, 2);
  });

  it('informa qué datos faltan', () => {
    const { resultado, faltan } = calcularFactura({ kwh: '', cu: '975', estrato: '', cs: '173' });
    expect(resultado).toBeNull();
    expect(faltan).toEqual(['consumo del mes (kWh)', 'estrato']);
  });
});

describe('clasificarHogar', () => {
  it('ubica 98 kWh por persona en la clase D', () => {
    const c = clasificarHogar('392', '4');
    expect(c.kwhPersona).toBe(98);
    expect(c.letra).toBe('D');
  });
  it('devuelve null sin personas', () => {
    expect(clasificarHogar('392', '')).toBeNull();
  });
});