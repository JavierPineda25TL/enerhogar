import { FUNDAMENTOS, PRIVACIDAD } from '../../domain/limites';
import { Advertencias } from '../ui/Limites';
import { MarcoNormativo } from '../ui/MarcoNormativo';

export function Pie() {
  return (
    <footer className="pie">
      <p className="privacidad">{PRIVACIDAD}</p>
      <h3>En qué se apoyan los cálculos</h3>
      <ul>{FUNDAMENTOS.map((t) => <li key={t}>{t}</li>)}</ul>
      <MarcoNormativo />
      <Advertencias />
      <p className="ayuda">
        Herramienta informativa: las cifras son estimaciones y no reemplazan la factura oficial del comercializador
        ni el diseño de un instalador certificado.
      </p>
    </footer>
  );
}
