import { Icono } from '../ui/Icono';
import { BotonCopiar } from '../ui/BotonCopiar';
import { SECCIONES } from './secciones';

export function BarraSuperior({ activa, resumen, onExportar, preparando }) {
  const indice = SECCIONES.findIndex((s) => s.id === activa);
  const seccion = SECCIONES[indice];

  return (
    <header className="superior">
      <div className="superior-titulo">
        <strong>{seccion.etiqueta}</strong>
      </div>
      <div className="superior-acciones">
        <BotonCopiar texto={resumen} />
        <button type="button" className="boton-brillo" onClick={onExportar} disabled={preparando}>
          <Icono nombre="descargar" tamano={18} />
          <span>{preparando ? 'Preparando…' : 'Exportar informe PDF'}</span>
        </button>
      </div>
      <div className="superior-barra" aria-hidden="true">
        <span style={{ width: `${((indice + 1) / SECCIONES.length) * 100}%` }} />
      </div>
    </header>
  );
}
