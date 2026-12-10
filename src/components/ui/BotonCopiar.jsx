import { useState } from 'react';
import { Icono } from './Icono';

export function BotonCopiar({ texto }) {
  const [copiado, setCopiado] = useState(null);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado('ok');
    } catch {
      setCopiado('error');
    }
    setTimeout(() => setCopiado(null), 2200);
  };

  const etiqueta = copiado === 'ok' ? '¡Copiado!' : copiado === 'error' ? 'No se pudo copiar' : 'Copiar resumen';

  return (
    <button type="button" className="boton-fantasma" onClick={copiar} aria-live="polite">
      <Icono nombre={copiado === 'ok' ? 'check' : 'copiar'} tamano={18} />
      <span>{etiqueta}</span>
    </button>
  );
}
