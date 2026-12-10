import { useState } from 'react';
import { useHogar } from '../../hooks/useHogar';
import { CampoNumero, CampoFecha } from '../ui/Campos';
import { OrigenDato } from '../ui/OrigenDato';
import { formatoNumero as f, formatoPesos, formatoRetorno } from '../../domain/utilidades';

const TONO_TIPO = { 'Bajo costo': 'bueno', 'Costo moderado': 'medio', 'Cambio tecnológico': 'malo' };

export function TarjetaMedida({ medida: m, realizada }) {
  const { estado, dispatch } = useHogar();
  const [marcando, setMarcando] = useState(false);
  const [fecha, setFecha] = useState('');

  const guardar = () => {
    dispatch({
      tipo: 'AGREGAR_ACCION',
      accion: {
        id: crypto.randomUUID(),
        medidaId: m.id,
        descripcion: m.nombre,
        fecha,
        costo: estado.costosMedidas[m.id] ?? '',
      },
    });
    setMarcando(false);
    setFecha('');
  };

  return (
    <div className={`medida ${m.activa ? 'activa' : ''}`}>
      <div className="medida-cabecera">
        <input type="checkbox" id={`med-${m.id}`} checked={m.activa}
          onChange={() => dispatch({ tipo: 'ALTERNAR_MEDIDA', id: m.id })} />
        <label htmlFor={`med-${m.id}`}>{m.nombre}</label>
        <span className={`nivel ${TONO_TIPO[m.tipo]}`}>{m.tipo}</span>
      </div>
      <p className="ayuda">
        Aplica a: {m.afectados.join(', ')}. Reducción de referencia: {f(m.reduccion * 100)} %.
      </p>
      <div className="medida-datos">
        <div><span className="ayuda">Ahorro <OrigenDato tipo="estimacion" /></span><b>{f(m.ahorro)} kWh/mes</b></div>
        <div><span className="ayuda">En pesos</span><b>{m.ahorroPesos === null ? '—' : formatoPesos(m.ahorroPesos)}</b></div>
        <CampoNumero id={`costo-${m.id}`} etiqueta="Costo cotizado" unidad="$"
          valor={estado.costosMedidas[m.id] ?? ''}
          onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_COSTO_MEDIDA', id: m.id, valor })} />
        <div><span className="ayuda">Retorno</span><b>{formatoRetorno(m.retorno)}</b></div>
      </div>

      {realizada ? (
        <p className="nivel bueno">Realizada{realizada.fecha ? ` el ${realizada.fecha}` : ''}. Su seguimiento está en «Acciones realizadas».</p>
      ) : marcando ? (
        <div className="marcar-realizada">
          <CampoFecha id={`fecha-${m.id}`} etiqueta="¿Cuándo la hiciste?" valor={fecha} onCambio={setFecha} />
          <button type="button" className="primario" disabled={!fecha} onClick={guardar}>Guardar</button>
          <button type="button" className="secundario" onClick={() => setMarcando(false)}>Cancelar</button>
        </div>
      ) : (
        <button type="button" className="secundario" onClick={() => setMarcando(true)}>Marcar como realizada</button>
      )}
    </div>
  );
}
