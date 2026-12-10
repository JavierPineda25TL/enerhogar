// Orden y textos de las vistas, agrupadas en dos niveles de uso
export const NIVELES = [
  { id: 'basico', titulo: 'Nivel básico', nota: 'Lo esencial para entender tu factura.' },
  { id: 'avanzado', titulo: 'Gestión avanzada', nota: 'Opcional: para quien quiera ir más allá.' },
];

export const SECCIONES = [
  { id: 'resumen', nivel: 'basico', etiqueta: 'Resumen de mi consumo', descripcion: 'Cifras clave y avance', icono: 'panel' },
  { id: 'recibo', nivel: 'basico', etiqueta: 'Mi recibo', descripcion: 'Periodo, factura y otros cobros', icono: 'recibo' },
  { id: 'historial', nivel: 'basico', etiqueta: 'Historial', descripcion: 'Tu consumo en el tiempo', icono: 'historial' },
  { id: 'indicadores', nivel: 'basico', etiqueta: 'Indicadores', descripcion: 'Trilema energético', icono: 'indicadores' },
  { id: 'glosario', nivel: 'basico', etiqueta: 'Cómo leer tu recibo', descripcion: 'Glosario y límites', icono: 'libro' },
  { id: 'equipos', nivel: 'avanzado', etiqueta: 'Equipos', descripcion: 'Inventario y Pareto', icono: 'equipos' },
  { id: 'medidas', nivel: 'avanzado', etiqueta: 'Medidas y acciones', descripcion: 'Ahorro, meta y seguimiento', icono: 'medidas' },
  { id: 'solar', nivel: 'avanzado', etiqueta: 'Energía solar', descripcion: 'Dimensiona tu sistema', icono: 'solar' },
  { id: 'gestion', nivel: 'avanzado', etiqueta: 'Gestión del hogar', descripcion: 'Autoevaluación voluntaria', icono: 'gestion' },
];

export const IDS = SECCIONES.map((s) => s.id);

// Qué secciones ya tienen resultados. 'glosario' y 'resumen' no se completan.
export function seccionesCompletas(r) {
  return {
    recibo: Boolean(r.factura.resultado || r.comparacionRecibo.totalPagar !== null) && r.dias !== null,
    historial: r.historial.suficiente,
    indicadores: r.indicadores.some((i) => i.disponible),
    equipos: r.inventario.pareto.length > 0,
    medidas: r.medidas.resumen.cantidad > 0 || r.acciones.length > 0,
    solar: Boolean(r.solar.resultado),
    gestion: Boolean(r.madurez),
  };
}

// El perfil se considera completo con el nivel básico; la gestión avanzada se cuenta aparte
export function progreso(completas) {
  const contar = (nivel) => {
    const ids = SECCIONES.filter((s) => s.nivel === nivel && s.id in completas).map((s) => s.id);
    return { hechas: ids.filter((id) => completas[id]).length, total: ids.length };
  };
  return { basico: contar('basico'), avanzado: contar('avanzado') };
}
