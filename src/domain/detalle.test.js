import { describe, it, expect } from 'vitest';
import { calcularFactura, compararConRecibo } from './factura';
import { calcularIndicadores } from './indicadores';
import { comprobarRecibo, hallazgosRecibo } from './detalle';
import { compararRecibos, mesesHasta } from './recibosAnteriores';
import { aNumeroConSigno, conMiles, quitarMiles, quitarSigno } from './utilidades';
import { ESTADO_INICIAL } from './constantes';
import { hogarReducer } from '../state/hogarReducer';
import { importarDatos, exportarDatos } from '../state/persistencia';

// Valores de dos recibos reales de un mismo hogar de estrato 2, sin datos que lo identifiquen.
// Las fechas son inventadas: solo se conserva la duración y la distancia entre los dos.
const A = {
  ...ESTADO_INICIAL.recibo,
  kwh: '151', cu: '844,48', estrato: '2', fechaInicio: '2020-12-10', fechaFin: '2021-01-10', dias: '31',
  totalPagar: '150210', valorEnergia: '93340', subsidioRecibo: '39534,82', valorAseo: '46670', valorAlumbrado: '10200', valorSeguridad: '0',
  lecturaAnterior: '516', lecturaActual: '667', factorMultiplo: '1', promedioDiario: '2,67',
  cuG: '284,94', cuT: '54,14', cuPR: '106,29', cuR: '24,09', cuD: '163,16', cuC: '211,86',
  cuotaAcuerdo: '5361', ajusteEnergia: '-1,66', ajusteAcuerdo: '-1',
  aseoFijo: '33139,98', aseoVariable: '13111,11', aseoCredito: '-96,93', aseoDebito: '515,05', aseoRedondeo: '-,12', aseoAproximacion: ',91',
  aseoCRT: '10466,06', aseoTTE: '0', aseoCB: '29936,08', aseoCDT: '4430,46', aseoCCS: '4142,28', aseoDCS: '0', aseoOtros: '0', aseoDesglose: '48974,88',
  alumbradoImpuesto: '10201,32', alumbradoRedondeo: '1,32', alumbradoAproximacion: '-2,64',
  saldoAnterior: '0', saldoFinanciado: '246566', diu: '51,05', diug: '80,92', fiu: '26', fiug: '76',
};
const B = {
  ...ESTADO_INICIAL.recibo,
  kwh: '212', cu: '1012,72', estrato: '2', fechaInicio: '2021-10-10', fechaFin: '2021-11-10', dias: '31',
  totalPagar: '205720', valorEnergia: '134330', subsidioRecibo: '85731,88', valorAseo: '54140', valorAlumbrado: '17250', valorSeguridad: '0',
  lecturaAnterior: '2378', lecturaActual: '2590', factorMultiplo: '1', promedioDiario: '7,04',
  cuG: '408,34', cuT: '49,64', cuPR: '144,09', cuR: '84,44', cuD: '130,73', cuC: '195,47',
  cuotaAcuerdo: '5361', moraEnergia: '2,37', ajusteEnergia: '2,87', ajusteAcuerdo: '-1',
  aseoFijo: '40543,83', aseoVariable: '13190,59', aseoCredito: '-30,01', aseoDebito: '162,83', aseoMora: '269,54', aseoRedondeo: '-,83', aseoAproximacion: '4,05',
  aseoCRT: '10652,54', aseoTTE: '0', aseoCB: '37369,27', aseoCDT: '4223,02', aseoCCS: '4409,05', aseoDCS: '0', aseoOtros: '0', aseoDesglose: '56653,88',
  alumbradoImpuesto: '17175,73', alumbradoMora: '72,73', alumbradoRedondeo: '-1,97', alumbradoAproximacion: '3,51',
  saldoAnterior: '0', saldoFinanciado: '192956', diu: '131,97', diug: '64,73', fiu: '53', fiug: '61',
};
const comparar = (r) => compararConRecibo({ estimado: calcularFactura(r).resultado.total, ...r });

describe('valores escritos como en el recibo', () => {
  it('acepta miles, decimales y negativos', () => {
    expect(quitarMiles('1.012,72')).toBe('1012,72');
    expect(aNumeroConSigno('-96,93')).toBe(-96.93);
    expect(aNumeroConSigno('-,12')).toBe(-0.12);
    expect(aNumeroConSigno('−1')).toBe(-1);
    expect(aNumeroConSigno('--1')).toBeNull();
    expect(aNumeroConSigno('')).toBeNull();
    expect(conMiles('-96,93')).toBe('-96,93');
    expect(quitarSigno('-39.534,82')).toBe('39.534,82');
  });
});

describe('dos recibos reales', () => {
  it.each([['A', A], ['B', B]])('recibo %s: cuadran las ocho comprobaciones', (_, r) => {
    const lista = comprobarRecibo(r);
    expect(lista).toHaveLength(8);
    expect(lista.filter((c) => !c.cuadra)).toEqual([]);
  });

  it('la estimación coincide con la energía del recibo sin cuotas, mora ni ajustes', () => {
    for (const [r, consumo] of [[A, 87981.66], [B, 128964.76]]) {
      const c = comparar(r);
      expect(c.energiaConsumo).toBeCloseTo(consumo, 2);
      expect(c.diferenciaEstimacion).toBeCloseTo(0, 2);
      expect(c.aviso).toBeNull();
    }
    expect(comparar(A).costoUnitarioAparente).toBeCloseTo(582.66, 2);
  });

  it('los otros cobros se reparten en aseo y alumbrado', () => {
    expect(comparar(B).otrosConceptos).toBe(71390);
    expect(comparar(B).partesOtros).toEqual([{ concepto: 'Aseo', valor: 54140 }, { concepto: 'Alumbrado público', valor: 17250 }]);
    expect(comparar({ ...B, valorAlumbrado: '' }).partesOtros.at(-1)).toEqual({ concepto: 'Sin identificar', valor: 17250 });
  });

  it('el siguiente kWh usa el subsidio real, no el tope del estrato', () => {
    const a = calcularFactura(A).resultado;
    expect(a.subsidioPct).toBeCloseTo(31, 1);
    expect(a.costoMarginal).toBeCloseTo(844.48 - 261.82, 2);
    const b = calcularFactura(B).resultado;
    expect(b.subsidioPct).toBeCloseTo(48.93, 2);
    expect(b.costoMarginal).toBeCloseTo(1012.72, 2);
    expect(calcularFactura({ ...A, kwh: '173' }).resultado.costoMarginal).toBeCloseTo(844.48, 2);
  });

  it('el indicador de costo unitario tampoco cuenta la cuota del acuerdo', () => {
    const ind = calcularIndicadores({ recibo: A, parametros: { fe: '0.22' }, factura: null, historial: { suficiente: false } });
    expect(ind.find((i) => i.id === 'costo-aparente').valor).toBeCloseTo(582.66, 2);
  });

  it('un valor mal copiado se señala', () => {
    const mal = comprobarRecibo({ ...B, lecturaActual: '2950' }).filter((c) => !c.cuadra);
    expect(mal.map((c) => c.id)).toEqual(['lecturas']);
    expect(comprobarRecibo(ESTADO_INICIAL.recibo)).toEqual([]);
  });

  it('hallazgos: calidad, acuerdo, mora y promedio impreso', () => {
    const texto = (r, id) => hallazgosRecibo(r, 31).find((h) => h.id === id)?.texto;
    expect(texto(A, 'calidad')).toContain('dentro del máximo');
    expect(texto(B, 'calidad')).toContain('132 horas');
    expect(texto(B, 'calidad')).not.toContain('53 interrupciones');
    expect(texto(A, 'financiacion')).toContain('46 cuotas');
    expect(texto(B, 'financiacion')).toContain('36 cuotas');
    expect(texto(A, 'mora')).toBeUndefined();
    expect(texto(B, 'mora')).toContain('345');
    expect(texto(B, 'promedio')).toContain('6,8');
  });

  it('compara los dos recibos', () => {
    const fila = (id) => compararRecibos(A, B).find((x) => x.id === id);
    expect(fila('total').diferencia).toBe(55510);
    expect(fila('energia').diferencia + fila('aseo').diferencia + fila('alumbrado').diferencia).toBe(55510);
    expect(fila('cu').pct).toBeCloseTo(19.92, 2);
  });
});

describe('pasar al recibo siguiente', () => {
  const kwh = ['', '', '', '', '', '6', '2', '64', '137', '137', '148', '151'];
  const estado = {
    ...ESTADO_INICIAL,
    recibo: { ...A, dias: '', personas: '4' },
    historial: ESTADO_INICIAL.historial.map((p, i) => ({ ...p, kwh: kwh[i] })),
  };

  it('corre el historial los meses que hay entre los dos y guarda el anterior', () => {
    const s = hogarReducer(estado, { tipo: 'NUEVO_RECIBO', fechaFin: B.fechaFin });
    expect(s.historial).toHaveLength(12);
    expect(s.historial.map((p) => p.kwh)).toEqual(['148', '151', '', '', '', '', '', '', '', '', '', '']);
    expect(s.historial[1].dias).toBe('31'); // salía de las fechas
    expect(s.recibosAnteriores).toEqual([estado.recibo]);
    expect(s.recibo).toMatchObject({ kwh: '', cuG: '', totalPagar: '', estrato: '2', personas: '4', fechaFin: B.fechaFin });
  });

  it('no hace nada si la fecha no es posterior', () => {
    expect(hogarReducer(estado, { tipo: 'NUEVO_RECIBO', fechaFin: '2020-11-10' })).toBe(estado);
    expect(mesesHasta(A, '')).toBeNull();
    expect(mesesHasta({ ...A, mes: '11' }, '2021-02-10')).toBe(2); // el historial termina en diciembre
  });

  it('los recibos guardados se exportan e importan', () => {
    const s = hogarReducer(estado, { tipo: 'NUEVO_RECIBO', fechaFin: B.fechaFin });
    expect(importarDatos(exportarDatos(s)).estado.recibosAnteriores).toEqual([estado.recibo]);
    expect(importarDatos(JSON.stringify({ recibo: { kwh: '1' } })).estado.recibosAnteriores).toEqual([]);
  });
});
