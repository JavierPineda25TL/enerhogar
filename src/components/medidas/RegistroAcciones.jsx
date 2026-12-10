import { useState } from 'react';
import { useHogar } from '../../hooks/useHogar';
import { CampoFecha, CampoNumero, CampoTexto } from '../ui/Campos';
import { OrigenDato } from '../ui/OrigenDato';
import { AVISO_COINCIDENCIA } from '../../domain/seguimiento';
import { formatoNumero as f, formatoPesos, aNumero } from '../../domain/utilidades';

// Hacer y verificar: lo que el hogar hizo y cómo se ve el consumo antes y después
export function RegistroAcciones({ acciones }) {
  const { dispatch } = useHogar();
  const [nueva, setNueva] = useState({ descripcion: '', fecha: '', costo: '' });
  const cambiar = (campo) => (valor) => setNueva((n) => ({ ...n, [campo]: valor }));

  const agregar = (e) => {
    e.preventDefault();
    dispatch({ tipo: 'AGREGAR_ACCION', accion: { id: crypto.randomUUID(), medidaId: null, ...nueva } });
    setNueva({ descripcion: '', fecha: '', costo: '' });
  };

  return (
    <div className="panel acciones">
      <h3>Acciones realizadas</h3>
      <p className="ayuda">
        Registra lo que cambiaste en casa (por ejemplo, «Cambié la nevera») y la fecha. La app compara tu
        consumo por día antes y después, con los periodos de lectura real.
      </p>

      <form className="form-accion" onSubmit={agregar}>
        <CampoTexto id="accion-descripcion" etiqueta="¿Qué hiciste?" valor={nueva.descripcion}
          onCambio={cambiar('descripcion')} placeholder="Cambié la nevera" />
        <CampoFecha id="accion-fecha" etiqueta="Fecha" valor={nueva.fecha} onCambio={cambiar('fecha')} />
        <CampoNumero id="accion-costo" etiqueta="Costo (opcional)" unidad="$" valor={nueva.costo} onCambio={cambiar('costo')} />
        <button type="submit" className="primario" disabled={!nueva.descripcion.trim() || !nueva.fecha}>Registrar acción</button>
      </form>

      {acciones.length === 0 ? (
        <p className="ayuda">Aún no has registrado acciones.</p>
      ) : (
        <ul className="lista-acciones">
          {acciones.map((a) => <Accion key={a.id} accion={a} />)}
        </ul>
      )}
    </div>
  );
}

function Accion({ accion: a }) {
  const { dispatch } = useHogar();
  const { resultado: r, faltan } = a.evaluacion;
  const costo = aNumero(a.costo);

  return (
    <li className="accion">
      <div className="accion-cabecera">
        <b>{a.descripcion || 'Acción sin descripción'}</b>
        <span className="ayuda">{a.fecha || 'sin fecha'}{costo !== null && ` · ${formatoPesos(costo)}`}</span>
        <button type="button" className="quitar" aria-label={`Quitar ${a.descripcion || 'acción'}`}
          onClick={() => dispatch({ tipo: 'QUITAR_ACCION', id: a.id })}>
          Quitar
        </button>
      </div>
      {r ? (
        <div className="antes-despues">
          <div><span className="ayuda">Antes</span><b>{f(r.antes)} kWh/día</b><small>{r.periodosAntes} periodos</small></div>
          <div><span className="ayuda">Después</span><b>{f(r.despues)} kWh/día</b><small>{r.periodosDespues} periodos</small></div>
          <div>
            <span className="ayuda">Cambio <OrigenDato tipo="calculado" /></span>
            <b>{r.variacionPct > 0 ? '+' : ''}{f(r.variacionPct)} %</b>
          </div>
        </div>
      ) : (
        <p className="ayuda">Para comparar falta: {faltan.join('; ')}.</p>
      )}
      <p className="ayuda aviso-coincidencia">{AVISO_COINCIDENCIA}</p>
      <details className="editar-accion">
        <summary>Editar</summary>
        <div className="grid-campos">
          <CampoTexto id={`desc-${a.id}`} etiqueta="Descripción" valor={a.descripcion}
            onCambio={(valor) => dispatch({ tipo: 'EDITAR_ACCION', id: a.id, campo: 'descripcion', valor })} />
          <CampoFecha id={`fecha-${a.id}`} etiqueta="Fecha" valor={a.fecha}
            onCambio={(valor) => dispatch({ tipo: 'EDITAR_ACCION', id: a.id, campo: 'fecha', valor })} />
          <CampoNumero id={`costo-accion-${a.id}`} etiqueta="Costo" unidad="$" valor={a.costo ?? ''}
            onCambio={(valor) => dispatch({ tipo: 'EDITAR_ACCION', id: a.id, campo: 'costo', valor })} />
        </div>
      </details>
    </li>
  );
}
