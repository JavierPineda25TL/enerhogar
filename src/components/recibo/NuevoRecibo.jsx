import { useState } from 'react';
import { useHogar } from '../../hooks/useHogar';
import { mesesHasta } from '../../domain/recibosAnteriores';
import { leerFecha } from '../../domain/periodos';
import { aNumero } from '../../domain/utilidades';
import { CampoFecha } from '../ui/Campos';

// Cierra el recibo actual y deja el formulario listo para el siguiente
export function NuevoRecibo() {
  const { estado, dispatch } = useHogar();
  const { recibo } = estado;
  const [abierto, setAbierto] = useState(false);
  const [fechaFin, setFechaFin] = useState('');
  if (aNumero(recibo.kwh) === null) return null;

  const conFecha = leerFecha(recibo.fechaFin) !== null;
  const meses = mesesHasta(recibo, fechaFin);

  const empezar = () => {
    dispatch({ tipo: 'NUEVO_RECIBO', fechaFin });
    setFechaFin('');
    setAbierto(false);
  };

  return (
    <details className="grupo-detalle" open={abierto} onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary><b>Llegó otro recibo</b></summary>
      {conFecha ? (
        <>
          <p className="ayuda">
            Este recibo queda guardado para compararlos, su consumo pasa al historial y el formulario queda vacío.
            Se conservan los datos de tu hogar.
          </p>
          <div className="grid-campos">
            <CampoFecha id="nuevoFin" etiqueta="Fecha de fin del nuevo periodo" valor={fechaFin} onCambio={setFechaFin}
              error={leerFecha(fechaFin) && meses === null ? 'Debe ser posterior a la del recibo actual' : null} />
          </div>
          <button type="button" className="secundario" disabled={meses === null} onClick={empezar}>Guardar este y empezar otro</button>
        </>
      ) : <p className="ayuda">Escribe primero la fecha de fin de este recibo, para ubicarlo bien en el historial.</p>}
    </details>
  );
}
