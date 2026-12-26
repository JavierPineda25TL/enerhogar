import { useState } from 'react';
import { buscarTermino } from '../../domain/glosario';

// Etiqueta de un campo con un botón (?) que muestra la definición del glosario
export function Etiqueta({ id, etiqueta, termino, oculta = false }) {
  const [abierta, setAbierta] = useState(false);
  const t = termino ? buscarTermino(termino) : null;

  return (
    <>
      <div className={oculta ? 'sr-only' : 'campo-etiqueta'}>
        <label htmlFor={id}>{etiqueta}</label>
        {t && (
          <button type="button" className="ayuda-termino" aria-expanded={abierta}
            aria-controls={`def-${id}`} aria-label={`Qué es: ${t.termino}`}
            onClick={() => setAbierta((v) => !v)}>
            ?
          </button>
        )}
      </div>
      {t && abierta && (
        <div id={`def-${id}`} className="definicion" role="note">
          <b>{t.termino}.</b> {t.definicion}
        </div>
      )}
    </>
  );
}
