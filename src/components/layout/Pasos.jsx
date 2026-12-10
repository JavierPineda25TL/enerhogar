import { Icono } from '../ui/Icono';
import { SECCIONES } from './secciones';

export function Pasos({ activa, onIr }) {
  const i = SECCIONES.findIndex((s) => s.id === activa);
  const anterior = SECCIONES[i - 1];
  const siguiente = SECCIONES[i + 1];

  return (
    <nav className="pasos" aria-label="Paso anterior y siguiente">
      {anterior ? (
        <button type="button" className="paso" onClick={() => onIr(anterior.id)}>
          <Icono nombre="izquierda" />
          <span><small>Anterior</small><b>{anterior.etiqueta}</b></span>
        </button>
      ) : <span />}
      {siguiente && (
        <button type="button" className="paso paso-siguiente" onClick={() => onIr(siguiente.id)}>
          <span><small>Siguiente</small><b>{siguiente.etiqueta}</b></span>
          <Icono nombre="derecha" />
        </button>
      )}
    </nav>
  );
}
