import { useCallback, useRef, useState } from 'react';

// Pide confirmación en un diálogo propio. confirmar() devuelve una promesa con true o false;
// cerrar con Escape o tocando fuera equivale a cancelar.
export function useConfirmacion() {
  const dialogo = useRef(null);
  const responder = useRef(null);
  const [datos, setDatos] = useState(null);

  const confirmar = useCallback((opciones) => new Promise((resolve) => {
    responder.current = resolve;
    setDatos(opciones);
    dialogo.current.returnValue = '';
    dialogo.current.showModal();
  }), []);

  const alCerrar = () => {
    responder.current?.(dialogo.current?.returnValue === 'si');
    responder.current = null;
  };

  const elemento = (
    <dialog ref={dialogo} className="dialogo" aria-labelledby="dialogo-titulo" aria-describedby="dialogo-texto"
      onClose={alCerrar} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(''); }}>
      <form method="dialog">
        <h2 id="dialogo-titulo">{datos?.titulo}</h2>
        <p id="dialogo-texto">{datos?.texto}</p>
        <div className="dialogo-acciones">
          <button value="" className="secundario">Cancelar</button>
          <button value="si" className={datos?.peligro ? 'primario peligro' : 'primario'}>{datos?.accion}</button>
        </div>
      </form>
    </dialog>
  );

  return [confirmar, elemento];
}
