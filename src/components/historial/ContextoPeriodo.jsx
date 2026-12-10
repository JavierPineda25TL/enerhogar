import { useHogar } from '../../hooks/useHogar';
import { MOTIVOS } from '../../domain/seguimiento';
import { formatoNumero } from '../../domain/utilidades';

// Preguntas opcionales cuando un periodo cambia ±10 % o más frente al anterior
export function ContextoPeriodo({ indice, periodo, variacion }) {
  const { dispatch } = useHogar();
  const motivos = periodo.motivos ?? [];
  const cambiar = (campo, valor) => dispatch({ tipo: 'ACTUALIZAR_HISTORIAL', indice, campo, valor });
  const alternar = (id) =>
    cambiar('motivos', motivos.includes(id) ? motivos.filter((m) => m !== id) : [...motivos, id]);

  return (
    <details className="contexto" open={motivos.length > 0 || periodo.nota !== ''}>
      <summary>
        {variacion > 0 ? 'Subió' : 'Bajó'} {formatoNumero(Math.abs(variacion))} % · ¿Qué cambió? <small>(opcional)</small>
      </summary>
      <div className="contexto-opciones">
        {MOTIVOS.map((m) => (
          <label key={m.id} className="casilla">
            <input type="checkbox" checked={motivos.includes(m.id)} onChange={() => alternar(m.id)} />
            {m.etiqueta}
          </label>
        ))}
        {motivos.includes('otro') && (
          <>
            <label className="sr-only" htmlFor={`nota-${indice}`}>Otro motivo</label>
            <input id={`nota-${indice}`} type="text" placeholder="Escribe el motivo"
              value={periodo.nota} onChange={(e) => cambiar('nota', e.target.value)} />
          </>
        )}
      </div>
    </details>
  );
}
