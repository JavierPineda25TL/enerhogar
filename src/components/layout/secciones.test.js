import { describe, it, expect } from 'vitest';
import { SECCIONES, progreso } from './secciones';

describe('niveles de uso', () => {
  it('agrupa la navegación en nivel básico y gestión avanzada', () => {
    const basico = SECCIONES.filter((s) => s.nivel === 'basico').map((s) => s.etiqueta);
    const avanzado = SECCIONES.filter((s) => s.nivel === 'avanzado').map((s) => s.etiqueta);
    expect(basico).toEqual(['Resumen de mi consumo', 'Guía del recibo', 'Mi recibo', 'Historial', 'Indicadores', 'Cómo leer tu recibo']);
    expect(avanzado).toEqual(['Equipos', 'Medidas y acciones', 'Energía solar', 'Gestión del hogar']);
  });

  it('el perfil se completa solo con el nivel básico; la gestión avanzada va aparte', () => {
    const completas = { recibo: true, historial: true, indicadores: true, equipos: false, medidas: false, solar: false, gestion: false };
    const p = progreso(completas);
    expect(p.basico).toEqual({ hechas: 3, total: 3 });
    expect(p.avanzado).toEqual({ hechas: 0, total: 4 });
  });
});
