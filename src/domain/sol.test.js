import { describe, it, expect } from 'vitest';
import { CASA_INICIAL, construirCasa } from './cubierta';
import { dimensionarSolar } from './solar';
import {
  DIAS_MES, DIA_TIPICO, alturaSol, anual, azimutSol, curvaDia, horaTexto, horasDeSol, hspDelDia, incidencia, mesDelDia, posicionSol, radiacion, radiacionPlano,
} from './sol';

const mediodia = (dia) => {
  let mejor = null;
  for (let h = 11; h < 13; h += 1 / 60) {
    const s = posicionSol(dia, h);
    if (!mejor || s[2] > mejor.s[2]) mejor = { s, h };
  }
  return mejor;
};

describe('posicionSol en Valledupar', () => {
  it('en junio el sol del mediodía pasa por el norte y en diciembre por el sur', () => {
    const junio = mediodia(172).s;
    const diciembre = mediodia(355).s;
    expect(azimutSol(junio)).toBeLessThan(5);
    expect(alturaSol(junio)).toBeCloseTo(90 - (23.45 - 10.465), 0);
    expect(azimutSol(diciembre)).toBeCloseTo(180, 0);
    expect(alturaSol(diciembre)).toBeCloseTo(90 - (23.45 + 10.465), 0);
  });

  it('el mediodía solar cae cerca de las 12 hora de Colombia', () => {
    // 73,25° O está 1,75° al oriente del meridiano 75: 7 minutos antes, más la ecuación del tiempo
    expect(mediodia(288).h).toBeCloseTo(12 - 7 / 60 - 14.5 / 60, 1);
  });

  it('sale por el oriente y se pone por el occidente', () => {
    expect(azimutSol(posicionSol(80, 7))).toBeGreaterThan(80);
    expect(azimutSol(posicionSol(80, 7))).toBeLessThan(100);
    expect(azimutSol(posicionSol(80, 17))).toBeGreaterThan(260);
  });
});

describe('radiación', () => {
  it('el reparto por meses conserva el promedio anual', () => {
    const meses = DIA_TIPICO.map((d) => hspDelDia(d, 5.3));
    expect(anual(meses) / 365).toBeCloseTo(5.3, 6);
  });

  it('la suma de las horas da las horas sol pico del día', () => {
    DIA_TIPICO.forEach((dia) => {
      const h = hspDelDia(dia, 5.3);
      let suma = 0;
      for (let t = 5.125; t < 19; t += 0.25) suma += radiacion(dia, t, h).global * 0.25;
      expect(Math.abs(suma / h - 1)).toBeLessThan(0.02);
    });
  });
});

describe('cómo incide el sol en cada superficie', () => {
  const caras = (casa) => construirCasa({ ...CASA_INICIAL, ancho: '10', fondo: '10', ...casa }).caras;

  it('de frente aprovecha todo; de espaldas, nada de la luz directa', () => {
    const r = { sol: [0, 0, 1], directa: 0.6, difusa: 0.3, global: 0.9 };
    expect(incidencia(r, [0, 0, 1])).toMatchObject({ angulo: 0, aprovecha: 1 });
    expect(incidencia(r, [0, 0, 1]).recibe).toBeCloseTo(0.9);
    const inclinada = incidencia(r, [0, Math.sin(Math.PI / 3), 0.5]);
    expect(inclinada.angulo).toBeCloseTo(60);
    expect(inclinada.aprovecha).toBeCloseTo(0.5);
    expect(incidencia({ ...r, sol: [0, 0.6, 0.8] }, [0, -1, 0]).aprovecha).toBe(0);
  });

  it('en una placa plana coincide con el dimensionamiento', () => {
    const [placa] = caras({ techo: 'plana' });
    const kwhDia = (anual(radiacionPlano(placa.normal, 5.3)) / 365) * 0.55 * 0.8;
    const { resultado } = dimensionarSolar({ kwh: '50', ahorro: 0, hsp: '5.3', pr: '0.8', cobertura: '100', panelW: '550', fe: 0.2 });
    expect(resultado.paneles).toBe(1);
    expect(Math.abs(kwhDia / (resultado.generacion / 30) - 1)).toBeLessThan(0.02);
  });

  it('la cara sur recibe más en diciembre y la norte en junio', () => {
    const [sur, norte] = caras({ inclinacion: '20' }).map((c) => radiacionPlano(c.normal, 5.3));
    expect(sur[11]).toBeGreaterThan(norte[11]);
    expect(norte[5]).toBeGreaterThan(sur[5]);
    expect(anual(sur)).toBeGreaterThan(anual(norte)); // a 10° de latitud norte gana el sur en el año
  });

  it('la cara oriente tiene su máximo en la mañana y la occidente en la tarde', () => {
    const [oriente, occidente] = caras({ frente: '90', inclinacion: '30' });
    const dia = curvaDia([oriente.normal, occidente.normal], 80, 5.3);
    const pico = (i) => dia.reduce((a, b) => (b.valores[i] > a.valores[i] ? b : a)).hora;
    expect(pico(0)).toBeLessThan(12);
    expect(pico(1)).toBeGreaterThan(12);
    expect(dia[0].valores).toEqual([0, 0]);
    expect(dia.at(-1).valores).toEqual([0, 0]);
  });
});

it('los días son más largos en junio que en diciembre, y más al norte la diferencia crece', () => {
  const largo = (dia, lugar) => { const h = horasDeSol(dia, lugar); return h.pone - h.sale; };
  expect(largo(172)).toBeGreaterThan(largo(355));
  expect(largo(172, { lat: 0, lon: -75 })).toBeCloseTo(12, 5);
  const { sale } = horasDeSol(172);
  expect(alturaSol(posicionSol(172, sale))).toBeCloseTo(0, 5);
});

it('escribe la hora como se dice en Colombia', () => {
  expect(horaTexto(6.25)).toBe('6:15 a. m.');
  expect(horaTexto(12)).toBe('12:00 p. m.');
  expect(DIAS_MES.reduce((a, b) => a + b)).toBe(365);
});

it('convierte el día del año en fecha', () => {
  expect(mesDelDia(1)).toEqual({ mes: 0, fecha: 1 });
  expect(mesDelDia(172)).toEqual({ mes: 5, fecha: 21 });
  expect(mesDelDia(365)).toEqual({ mes: 11, fecha: 31 });
});
