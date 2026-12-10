import { useHogar } from '../../hooks/useHogar';
import { CampoNumero } from '../ui/Campos';
import { PARAMETROS_TARIFARIOS } from '../../domain/constantes';

const CAMPOS = [
  { campo: 'subsidio1', etiqueta: 'Subsidio estrato 1', unidad: '%' },
  { campo: 'subsidio2', etiqueta: 'Subsidio estrato 2', unidad: '%' },
  { campo: 'subsidio3', etiqueta: 'Subsidio estrato 3', unidad: '%' },
  { campo: 'contribucion', etiqueta: 'Contribución estratos 5, 6 y comercial', unidad: '%' },
  { campo: 'subsistenciaBaja', etiqueta: 'Subsistencia bajo 1.000 m s. n. m.', unidad: 'kWh' },
  { campo: 'subsistenciaAlta', etiqueta: 'Subsistencia desde 1.000 m s. n. m.', unidad: 'kWh' },
];

export function ParametrosTarifarios() {
  const { estado, dispatch } = useHogar();
  const p = estado.parametros;
  const cambiados = CAMPOS.some((c) => p[c.campo] !== PARAMETROS_TARIFARIOS[c.campo]);

  return (
    <details className="panel parametros">
      <summary><b>Parámetros tarifarios</b> <span className="ayuda">· editables</span></summary>
      <p className="aviso">Valores de referencia; verifica los vigentes con tu comercializador.</p>
      <div className="grid-campos">
        {CAMPOS.map((c) => (
          <CampoNumero key={c.campo} id={`param-${c.campo}`} etiqueta={c.etiqueta} unidad={c.unidad}
            valor={p[c.campo] ?? ''}
            onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_PARAMETRO', campo: c.campo, valor })} />
        ))}
      </div>
      {cambiados && (
        <button type="button" className="secundario"
          onClick={() => CAMPOS.forEach((c) =>
            dispatch({ tipo: 'ACTUALIZAR_PARAMETRO', campo: c.campo, valor: PARAMETROS_TARIFARIOS[c.campo] }))}>
          Volver a los valores de referencia
        </button>
      )}
    </details>
  );
}
