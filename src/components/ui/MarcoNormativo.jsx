import { MARCO_NORMATIVO, ACLARACION_ISO } from '../../domain/limites';

export function MarcoNormativo() {
  return (
    <section className="marco">
      <h3>Marco normativo de referencia</h3>
      <ul>
        {MARCO_NORMATIVO.map((m) => (
          <li key={m.norma}><b>{m.norma}:</b> {m.texto}</li>
        ))}
      </ul>
      <p className="ayuda"><b>{ACLARACION_ISO}</b></p>
    </section>
  );
}
