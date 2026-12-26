import { FUNDAMENTOS, PRIVACIDAD } from '../../domain/limites';
import { Advertencias } from '../ui/Limites';
import { MarcoNormativo } from '../ui/MarcoNormativo';

export function Pie() {
  return (
    <footer className="pie">
      <p>
        {PRIVACIDAD} EnerHogar es una herramienta informativa: las cifras son estimaciones y no reemplazan la factura
        oficial del comercializador ni el diseño de un instalador certificado.
      </p>
      <details>
        <summary>Advertencias de seguridad y alcance</summary>
        <Advertencias />
      </details>
      <details>
        <summary>En qué se apoyan los cálculos y marco normativo</summary>
        <ul>{FUNDAMENTOS.map((t) => <li key={t}>{t}</li>)}</ul>
        <MarcoNormativo />
      </details>
    </footer>
  );
}
