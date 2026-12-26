import { ESCALA } from '../../domain/constantes';
import { formatoNumero } from '../../domain/utilidades';

// Versión compacta de la escala A–G para el resumen
export function EscalaTira({ clasificacion: c, onIr }) {
  return (
    <section className="panel tira">
      <h2>{c ? `Letra ${c.letra} en la escala orientativa` : 'Escala orientativa de la A a la G'}</h2>
      <div className="tira-letras" aria-hidden="true">
        {ESCALA.map((n, i) => (
          <span key={n.letra} className={i === c?.indice ? 'actual' : undefined} style={{ '--tono': n.color }}>{n.letra}</span>
        ))}
      </div>
      <p>
        {c
          ? <><b>{formatoNumero(c.kwhPersona)} kWh por persona</b> en el periodo. </>
          : 'Con el consumo y el número de personas ubicas tu hogar. '}
        <span className="ayuda">No es una etiqueta oficial.</span>
      </p>
      <button type="button" className="enlace" onClick={() => onIr('recibo')}>
        {c ? 'Ver la escala completa' : 'Escribir cuántas personas son'}
      </button>
    </section>
  );
}
