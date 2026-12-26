import { describe, it, expect } from 'vitest';
import { aUbicacion, buscarDireccion, direccionLegible, frenteHaciaCalle, leerVia, normalizarDireccion } from './mapa';

describe('direcciones', () => {
  it('entiende las formas usuales de escribirlas', () => {
    const esperado = { via: 'KR900', placa: '9B30' };
    for (const t of ['Carrera 900 # 9B-30', 'cra. 900 #9b 30', 'KR 900 No. 9B - 30', 'Kra 900 N° 9 B 30', 'Cr900 Nro 9B-30']) {
      expect(normalizarDireccion(t)).toEqual(esperado);
    }
    expect(normalizarDireccion('Calle 9 C # 1-2').via).toBe('CL9C');
  });

  const calles = { 'CL 900': ['1 10', 0, 0, '1 101', 10, 0], 'CL 900A': ['1 10', 50, 0], 'KR 900': ['1 10', 70, 0] };
  it('pone primero la dirección exacta', () => {
    const r = buscarDireccion(calles, 'calle 900 # 1-10');
    expect(r.map(direccionLegible)).toEqual(['Calle 900 # 1-10', 'Calle 900 # 1-101']);
    expect(r[1].punto).toEqual([1, 0]);
  });
  it('sugiere mientras se escribe y no responde a textos muy cortos', () => {
    expect(buscarDireccion(calles, 'calle 900')).toHaveLength(3);
    expect(buscarDireccion(calles, 'calle 900 1 10')[0].calle).toBe('CL 900');
    expect(buscarDireccion(calles, 'c')).toEqual([]);
  });
});

describe('ubicación', () => {
  const via = leerVia(['Calle 900'])([0, 0, -500, 0, 1000, 0]); // de oeste a este
  it('lee los puntos como diferencias en decímetros', () => {
    expect(via).toEqual({ nombre: 'Calle 900', principal: false, puntos: [[-50, 0], [50, 0]], caja: [-50, 0, 50, 0] });
  });
  it('propone el frente hacia la calle más cercana', () => {
    expect(frenteHaciaCalle([0, 12], [via])).toEqual({ azimut: 180, calle: 'Calle 900' });
    expect(frenteHaciaCalle([0, -12], [via]).azimut).toBe(0);
    expect(frenteHaciaCalle([0, 500], [via])).toBeNull();
  });
  it('en una esquina prefiere la calle de la dirección', () => {
    const cruce = leerVia(['Carrera 900'])([0, 0, 50, -500, 0, 1000]); // de sur a norte, a 5 m
    expect(frenteHaciaCalle([0, 12], [via, cruce]).azimut).toBe(90);
    expect(frenteHaciaCalle([0, 12], [via, cruce], 'CL 900').azimut).toBe(180);
    expect(frenteHaciaCalle([0, 12], [via, cruce], 'CL 1').azimut).toBe(90);
  });
  it('guarda la ubicación redondeada', () => {
    expect(aUbicacion([5000, 5000], [-73.25, 10.46])).toEqual([10.51, -73.2]);
  });
});
