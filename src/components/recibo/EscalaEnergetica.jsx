import { ESCALA } from '../../domain/constantes';
import { formatoNumero } from '../../domain/utilidades';
import { OrigenDato } from '../ui/OrigenDato';

const NOTA = 'Escala orientativa de este proyecto: no es una etiqueta oficial ni una calificación de eficiencia de tu vivienda.';

export function EscalaEnergetica({ clasificacion }) {
  if (!clasificacion) {
    return (
      <section className="panel vacio">
        <h2>Escala orientativa A–G</h2>
        <p>Ingresa el consumo del periodo y el número de personas para ubicar tu hogar en la escala.</p>
        <p className="ayuda">{NOTA}</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Tu hogar está en la letra {clasificacion.letra} <OrigenDato tipo="calculado" /></h2>
      <p>{formatoNumero(clasificacion.kwhPersona)} kWh por persona en el periodo</p>
      <div className="escala">
        {ESCALA.map((nivel, i) => (
          <div key={nivel.letra} className="escala-fila">
            <div className="escala-barra"
              style={{
                width: `${40 + i * 9}%`,
                background: nivel.color,
                color: [0, 1, 5, 6].includes(i) ? '#fff' : '#1a1a1a',
              }}>
              {nivel.letra}
            </div>
            {i === clasificacion.indice && (
              <div className="escala-flecha">{formatoNumero(clasificacion.kwhPersona)}</div>
            )}
          </div>
        ))}
      </div>
      <p className="ayuda nota-escala">{NOTA}</p>
    </section>
  );
}
