import { useHogar } from '../../hooks/useHogar';
import { aNumero, formatoNumero } from '../../domain/utilidades';

const COLUMNAS = [
  { campo: 'potencia', etiqueta: 'Potencia (W)' },
  { campo: 'cantidad', etiqueta: 'Cantidad' },
  { campo: 'horas', etiqueta: 'Horas/día', max: 24 },
  { campo: 'uso', etiqueta: 'Uso %', max: 100 },
];

export function FilaEquipo({ equipo }) {
  const { dispatch } = useHogar();
  const editar = (campo) => (e) =>
    dispatch({ tipo: 'EDITAR_EQUIPO', id: equipo.id, campo, valor: e.target.value });

  return (
    <tr>
      <td data-l="Equipo">
        <input aria-label="Nombre del equipo" placeholder="Nombre del equipo"
          value={equipo.nombre} onChange={editar('nombre')} />
      </td>
      {COLUMNAS.map((c) => {
        const valor = equipo[c.campo];
        const n = aNumero(valor);
        const invalido = valor !== '' && (n === null || (c.max && n > c.max));
        return (
          <td key={c.campo} data-l={c.etiqueta}>
            <input className="entrada-num" inputMode="decimal" aria-label={c.etiqueta}
              aria-invalid={invalido} value={valor} onChange={editar(c.campo)} />
          </td>
        );
      })}
      <td data-l="kWh/mes" className="valor">
        {equipo.kwh === null ? '—' : formatoNumero(equipo.kwh)}
      </td>
      <td>
        <button type="button" className="quitar"
          aria-label={`Quitar ${equipo.nombre || 'equipo'}`}
          onClick={() => dispatch({ tipo: 'QUITAR_EQUIPO', id: equipo.id })}>
          Quitar
        </button>
      </td>
    </tr>
  );
}