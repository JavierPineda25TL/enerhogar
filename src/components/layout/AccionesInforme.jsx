import { Icono } from '../ui/Icono';
import { BotonCopiar } from '../ui/BotonCopiar';

export function AccionesInforme({ resumen, onExportar, preparando }) {
  return (
    <div className="acciones-informe">
      <button type="button" className="primario" onClick={onExportar} disabled={preparando}>
        <Icono nombre="descargar" tamano={18} />
        <span>{preparando ? 'Preparando…' : 'Exportar PDF'}</span>
      </button>
      <BotonCopiar texto={resumen} />
    </div>
  );
}
