import { useRef, useState } from 'react';
import { useHogar } from '../../hooks/useHogar';
import { exportarDatos, importarDatos } from '../../state/persistencia';
import { Icono } from '../ui/Icono';
import { useConfirmacion } from '../ui/Confirmacion';

// Exportar, importar y borrar los datos guardados en este navegador
export function TusDatos() {
  const { estado, dispatch } = useHogar();
  const archivo = useRef(null);
  const [mensaje, setMensaje] = useState(null);
  const [confirmar, dialogo] = useConfirmacion();

  const exportar = () => {
    const blob = new Blob([exportarDatos(estado)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enerhogar-datos-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMensaje({ tono: 'bueno', texto: 'Archivo descargado. Guárdalo para recuperar tus datos en otro navegador.' });
  };

  const importar = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = ''; // permite volver a elegir el mismo archivo
    if (!f) return;
    const r = importarDatos(await f.text());
    if (!r.ok) {
      setMensaje({ tono: 'malo', texto: `No se importó nada: ${r.error}` });
      return;
    }
    const seguir = await confirmar({
      titulo: '¿Reemplazar tus datos?',
      texto: 'Los datos del archivo reemplazarán todo lo que tienes ahora en este navegador.',
      accion: 'Reemplazar datos',
    });
    if (!seguir) {
      setMensaje({ tono: 'medio', texto: 'Importación cancelada. Tus datos no cambiaron.' });
      return;
    }
    dispatch({ tipo: 'REEMPLAZAR_ESTADO', estado: r.estado });
    setMensaje({ tono: 'bueno', texto: 'Datos importados.' });
  };

  const borrar = async () => {
    const seguir = await confirmar({
      titulo: '¿Borrar todos los datos?',
      texto: 'Se borrarán todos los datos guardados en este navegador. No se pueden recuperar si no los exportaste antes.',
      accion: 'Borrar datos',
      peligro: true,
    });
    if (seguir) {
      dispatch({ tipo: 'REINICIAR' });
      setMensaje({ tono: 'medio', texto: 'Datos borrados.' });
    }
  };

  return (
    <fieldset className="grupo tus-datos">
      <legend>Tus datos</legend>
      <p className="ayuda">
        La app no pide nombre, dirección, número de cuenta ni número de medidor. Puedes llevarte tus datos en un archivo.
      </p>
      <div className="acciones-datos">
        <button type="button" className="secundario" onClick={exportar}>
          <Icono nombre="descargar" tamano={18} /> Exportar mis datos
        </button>
        <button type="button" className="secundario" onClick={() => archivo.current?.click()}>
          Importar datos
        </button>
        <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={importar} />
        <button type="button" className="secundario peligro" onClick={borrar}>Borrar todos los datos</button>
      </div>
      <p aria-live="polite">{mensaje && <span className={`nivel ${mensaje.tono}`}>{mensaje.texto}</span>}</p>
      {dialogo}
    </fieldset>
  );
}
