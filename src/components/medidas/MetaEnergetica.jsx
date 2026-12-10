import { useHogar } from '../../hooks/useHogar';
import { RANGOS_AHORRO } from '../../domain/constantes';
import { formatoNumero as f } from '../../domain/utilidades';

export function MetaEnergetica({ meta }) {
  const { estado, dispatch } = useHogar();

  return (
    <div className="meta">
      <h3>Meta energética</h3>
      <label htmlFor="meta">Reducción propuesta: <strong>{estado.meta} %</strong></label>
      <input id="meta" type="range" min="0" max="50" step="1" value={estado.meta}
        onChange={(e) => dispatch({ tipo: 'ACTUALIZAR_META', valor: Number(e.target.value) })} />

      {!meta ? (
        <p className="ayuda">Ingresa el consumo del mes o 3 meses de historial para fijar la meta.</p>
      ) : (
        <>
          <p>
            Meta mensual: <strong>{f(meta.objetivo)} kWh</strong> ({meta.origen}: {f(meta.base)} kWh).
          </p>
          {meta.proyectado !== null && (
            <p className={`nivel ${meta.alcanza ? 'bueno' : 'medio'}`}>
              {meta.alcanza
                ? `Con las medidas marcadas llegas a ${f(meta.proyectado)} kWh: alcanzas la meta.`
                : `Con las medidas marcadas llegas a ${f(meta.proyectado)} kWh: te faltan ${f(meta.faltante)} kWh.`}
            </p>
          )}
        </>
      )}

      <table className="desglose">
        <tbody>
          {RANGOS_AHORRO.slice(1).map((r) => (
            <tr key={r.nombre}>
              <td>{r.nombre} · {r.tiempo}</td>
              <td className="valor">{r.rango}</td>
            </tr>
          ))}
        </tbody>
      </table>
            <p className="ayuda">Ahorros típicos de un sistema de gestión de la energía según la experiencia internacional.</p>
    </div>
  );
}