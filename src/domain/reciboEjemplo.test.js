import { describe, it, expect } from 'vitest';
import { EJEMPLO, impreso } from './reciboEjemplo';
import { CAMPOS_DETALLE, comprobarRecibo } from './detalle';
import { ESTADO_INICIAL } from './constantes';
import { quitarMiles, quitarSigno } from './utilidades';
import { PASOS } from '../components/guia/pasos';
import { buscarCampo } from '../components/recibo/campos';

// Lo que quedaría guardado si alguien copia el ejemplo tal como está impreso
const copiado = Object.fromEntries(Object.entries(EJEMPLO).map(([campo, valor]) => {
  const texto = buscarCampo(campo)?.signo === 'quitar' ? quitarSigno(valor) : valor;
  return [campo, quitarMiles(texto)];
}));

describe('recibo de ejemplo de la guía', () => {
  it('cuadra en todas las comprobaciones de la app', () => {
    const comprobaciones = comprobarRecibo({ ...ESTADO_INICIAL.recibo, ...copiado });
    expect(comprobaciones.map((c) => c.id)).toEqual(['lecturas', 'dias', 'cu', 'energia', 'aseo', 'tarifaAseo', 'alumbrado', 'total']);
    expect(comprobaciones.filter((c) => !c.cuadra)).toEqual([]);
  });

  it('imprime las fechas como el recibo', () => {
    expect(impreso('fechaFin')).toBe('14/04/2026');
    expect(impreso('subsidioRecibo')).toBe('-85.731,88');
  });
});

describe('pasos de la guía', () => {
  const campos = PASOS.flatMap((p) => p.campos);

  it('pide cada campo una sola vez y todos existen en el recibo', () => {
    expect(new Set(campos).size).toBe(campos.length);
    expect(campos.filter((c) => !(c in ESTADO_INICIAL.recibo))).toEqual([]);
  });

  it('explica todos los valores del detalle', () => {
    expect(CAMPOS_DETALLE.filter((c) => !campos.includes(c))).toEqual([]);
  });

  it('muestra en el ejemplo todo lo que pide, salvo el valor en reclamo, que viene vacío', () => {
    expect(campos.filter((c) => !EJEMPLO[c])).toEqual(['montoReclamo']);
  });
});
