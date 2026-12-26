import { colorRadiacion } from './colores';

const w = (kw) => Math.round(kw * 1000);

// Cómo llega el sol a cada parte de la casa en el momento elegido
export function Superficies({ superficies, foco, onFoco, deDia }) {
  return (
    <div className="panel superficies">
      <h3>Dónde pega el sol ahora</h3>
      <p className="ayuda">Elige una superficie para ver su ángulo en la casa. A 0° los rayos llegan de frente y se aprovechan completos. La última columna es la radiación que recibe.</p>
      <table>
        <thead><tr><th scope="col">Superficie</th><th scope="col">Ángulo</th><th scope="col">W/m²</th></tr></thead>
        <tbody>
          {superficies.map((s) => (
            <tr key={s.id} className={s.id === foco ? 'elegida' : undefined}>
              <th scope="row">
                <button type="button" aria-pressed={s.id === foco} onClick={() => onFoco(s.id)}>
                  <i style={{ background: colorRadiacion(s.recibe) }} aria-hidden="true" />{s.nombre}
                </button>
              </th>
              <td>{!deDia ? '—' : s.aprovecha > 0.01 ? `${Math.round(s.angulo)}°` : 'Sin rayos'}</td>
              <td>{w(s.recibe)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
