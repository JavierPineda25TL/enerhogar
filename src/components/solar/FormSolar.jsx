import { useHogar } from '../../hooks/useHogar';
import { CampoNumero } from '../ui/Campos';

const CAMPOS = [
  { campo: 'hsp', etiqueta: 'Horas sol pico', unidad: 'h/día', ayuda: 'Radiación diaria promedio del sitio. Consúltala en el Atlas de Radiación Solar del IDEAM.' },
  { campo: 'pr', etiqueta: 'Rendimiento del sistema (PR)', unidad: '', ayuda: 'Pérdidas por temperatura, cableado e inversor. Suele estar entre 0,75 y 0,85.' },
  { campo: 'cobertura', etiqueta: 'Consumo a cubrir', unidad: '%' },
  { campo: 'panelW', etiqueta: 'Potencia de cada panel', unidad: 'W', ayuda: 'Aparece en la ficha técnica o en la cotización.' },
  { campo: 'costoKwp', etiqueta: 'Costo instalado', unidad: '$/kWp', ayuda: 'Opcional: para calcular inversión y retorno.' },
];

export function FormSolar() {
  const { estado, dispatch } = useHogar();

  return (
    <div className="panel">
      <h3>Datos del sistema</h3>
      <div className="grid-campos">
        {CAMPOS.map((c) => (
          <CampoNumero key={c.campo} id={`solar-${c.campo}`} etiqueta={c.etiqueta}
            unidad={c.unidad} ayuda={c.ayuda} valor={estado.solar[c.campo]}
            onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_SOLAR', campo: c.campo, valor })} />
        ))}
      </div>
    </div>
  );
}