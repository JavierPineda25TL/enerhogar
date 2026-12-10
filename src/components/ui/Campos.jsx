import { aNumero } from '../../domain/utilidades';
import { leerFecha } from '../../domain/periodos';
import { Etiqueta } from './Etiqueta';

function Pie({ error, ayuda }) {
  if (error) return <small className="error">{error}</small>;
  return ayuda ? <small className="ayuda">{ayuda}</small> : null;
}

export function CampoNumero({ id, etiqueta, valor, onCambio, unidad, ayuda, placeholder, termino }) {
  const invalido = valor !== '' && aNumero(valor) === null;

  return (
    <div className="campo">
      <Etiqueta id={id} etiqueta={etiqueta} termino={termino} />
      <div className="campo-entrada">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={valor}
          placeholder={placeholder}
          onChange={(e) => onCambio(e.target.value)}
          aria-invalid={invalido}
        />
        {unidad && <span className="unidad">{unidad}</span>}
      </div>
      <Pie error={invalido && 'Escribe un número positivo'} ayuda={ayuda} />
    </div>
  );
}

export function CampoTexto({ id, etiqueta, valor, onCambio, ayuda, placeholder, termino }) {
  return (
    <div className="campo">
      <Etiqueta id={id} etiqueta={etiqueta} termino={termino} />
      <input id={id} type="text" value={valor} placeholder={placeholder}
        onChange={(e) => onCambio(e.target.value)} />
      <Pie ayuda={ayuda} />
    </div>
  );
}

export function CampoFecha({ id, etiqueta, valor, onCambio, ayuda, error, termino }) {
  const invalido = valor !== '' && leerFecha(valor) === null;
  return (
    <div className="campo">
      <Etiqueta id={id} etiqueta={etiqueta} termino={termino} />
      <input id={id} type="date" value={valor} aria-invalid={invalido || Boolean(error)}
        onChange={(e) => onCambio(e.target.value)} />
      <Pie error={invalido ? 'Fecha no válida' : error} ayuda={ayuda} />
    </div>
  );
}

export function CampoSelect({ id, etiqueta, valor, onCambio, opciones, vacio = 'Selecciona…', ayuda, termino }) {
  return (
    <div className="campo">
      <Etiqueta id={id} etiqueta={etiqueta} termino={termino} />
      <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)}>
        <option value="">{vacio}</option>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>{o.etiqueta}</option>
        ))}
      </select>
      <Pie ayuda={ayuda} />
    </div>
  );
}
