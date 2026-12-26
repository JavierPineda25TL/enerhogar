import { useState } from 'react';
import { flushSync } from 'react-dom';
import { aNumero, aNumeroConSigno, conMiles, quitarMiles, quitarSigno } from '../../domain/utilidades';
import { leerFecha } from '../../domain/periodos';
import { Etiqueta } from './Etiqueta';

function Pie({ error, ayuda }) {
  if (error) return <small className="error">{error}</small>;
  return ayuda ? <small className="ayuda">{ayuda}</small> : null;
}

const EN_PESOS = ['$', '$/kWp', '$/kWh'];

export function CampoNumero({ id, etiqueta, valor, onCambio, unidad, ayuda, placeholder, termino, signo, compacto = false }) {
  const [editando, setEditando] = useState(false);
  const invalido = valor !== '' && (signo === 'libre' ? aNumeroConSigno : aNumero)(valor) === null;
  const pesos = EN_PESOS.includes(unidad);

  const alEscribir = (texto) => {
    const limpio = signo === 'quitar' ? quitarSigno(texto) : texto;
    onCambio(pesos ? quitarMiles(limpio) : limpio);
  };

  // En pesos se edita sin separadores. El cambio de texto borraría la selección
  // que deja el tabulador, así que se vuelve a seleccionar todo.
  const alEnfocar = (e) => {
    const campo = e.currentTarget;
    flushSync(() => setEditando(true));
    if (pesos) campo.select();
  };

  return (
    <div className="campo">
      <Etiqueta id={id} etiqueta={etiqueta} termino={termino} oculta={compacto} />
      <div className="campo-entrada">
        {pesos && <span className="unidad unidad-antes">$</span>}
        <input
          id={id}
          type="text"
          inputMode={signo ? 'text' : 'decimal'} // el teclado decimal del celular no trae el menos
          autoComplete="off"
          value={pesos && !editando ? conMiles(valor) : valor}
          placeholder={placeholder}
          onFocus={alEnfocar}
          onBlur={() => setEditando(false)}
          onChange={(e) => alEscribir(e.target.value)}
          aria-invalid={invalido}
        />
        {unidad && unidad !== '$' && !compacto && <span className="unidad">{unidad.replace('$/', 'por ')}</span>}
      </div>
      <Pie error={invalido && (signo === 'libre' ? 'Escribe un número' : 'Escribe un número positivo')} ayuda={ayuda} />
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

export function CampoSelect({ id, etiqueta, valor, onCambio, opciones, vacio = 'Selecciona…', ayuda, termino, compacto = false, ancho = false }) {
  return (
    <div className={`campo ${ancho ? 'campo-ancho' : ''}`}>
      <Etiqueta id={id} etiqueta={etiqueta} termino={termino} oculta={compacto} />
      <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)}>
        {vacio !== null && <option value="">{vacio}</option>}
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>{o.etiqueta}</option>
        ))}
      </select>
      <Pie ayuda={ayuda} />
    </div>
  );
}
