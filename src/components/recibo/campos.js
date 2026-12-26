import { GRUPOS_DETALLE } from '../../domain/detalle';

// Definición de los campos del recibo que comparten el formulario y la guía
export const CAMPOS_CONSUMO = [
  { campo: 'kwh', etiqueta: 'Consumo del periodo', unidad: 'kWh', termino: 'kwh', ayuda: 'Aparece como «consumo» o «energía activa»' },
  { campo: 'cu', etiqueta: 'Costo unitario (CU)', unidad: '$/kWh', termino: 'cu', ayuda: 'Valor en pesos del kWh antes de subsidios' },
];

export const CAMPOS_VALORES = [
  { campo: 'totalPagar', etiqueta: 'Total a pagar del recibo', unidad: '$', termino: 'otros-conceptos', ayuda: 'El valor final que pagas' },
  { campo: 'valorEnergia', etiqueta: 'Valor del servicio de energía', unidad: '$', termino: 'otros-conceptos', ayuda: 'Solo si tu recibo lo separa de otros cobros' },
  { campo: 'subsidioRecibo', etiqueta: 'Subsidio en el recibo', unidad: '$', termino: 'subsidio', signo: 'quitar', ayuda: 'Si aparece, reemplaza al porcentaje estimado' },
  { campo: 'contribucionRecibo', etiqueta: 'Contribución en el recibo', unidad: '$', termino: 'contribucion', ayuda: 'Si aparece, reemplaza al porcentaje estimado' },
  { campo: 'valorAseo', etiqueta: 'Aseo', unidad: '$', termino: 'otros-conceptos' },
  { campo: 'valorAlumbrado', etiqueta: 'Alumbrado público', unidad: '$', termino: 'otros-conceptos' },
  { campo: 'valorSeguridad', etiqueta: 'Seguridad y convivencia', unidad: '$', termino: 'otros-conceptos' },
];

const CAMPOS = new Map(
  [...CAMPOS_CONSUMO, ...CAMPOS_VALORES, ...GRUPOS_DETALLE.flatMap((g) => g.campos)].map((c) => [c.campo, c]),
);

export const buscarCampo = (campo) => CAMPOS.get(campo) ?? null;
