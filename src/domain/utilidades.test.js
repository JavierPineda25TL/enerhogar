import { describe, it, expect } from 'vitest';
import { aNumero, conMiles, quitarMiles } from './utilidades';

describe('valores en pesos', () => {
  it('lee el punto como separador de miles, igual que la factura', () => {
    expect(aNumero(quitarMiles('231.400'))).toBe(231400);
    expect(aNumero(quitarMiles('1.231.400'))).toBe(1231400);
    expect(aNumero(quitarMiles('231.400,50'))).toBe(231400.5);
  });

  it('no toca lo que aún no es un grupo de miles', () => {
    expect(quitarMiles('231.4')).toBe('231.4');
    expect(quitarMiles('231400')).toBe('231400');
  });

  it('muestra los miles y deja igual lo que no es un número', () => {
    expect(conMiles('231400')).toBe('231.400');
    expect(conMiles('4500')).toBe('4.500');
    expect(conMiles('')).toBe('');
    expect(conMiles('abc')).toBe('abc');
  });
});
