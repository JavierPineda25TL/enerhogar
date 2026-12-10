import { LIMITES_FACTURA, ADVERTENCIAS } from '../../domain/limites';
import { Icono } from './Icono';

export function LimitesRecibo({ compacto = false }) {
  return (
    <section className={`panel limites ${compacto ? 'compacto' : ''}`}>
      <h3>Lo que tu recibo puede y no puede decir</h3>
      <div className="tabla-scroll">
        <table className="tabla-limites">
          <thead>
            <tr>
              <th scope="col"><span className="si">Se puede concluir de la factura</span></th>
              <th scope="col"><span className="no">No se puede concluir solo con la factura</span></th>
            </tr>
          </thead>
          <tbody>
            {LIMITES_FACTURA.map((l) => (
              <tr key={l.si}>
                <td data-l="Se puede concluir">{l.si}</td>
                <td data-l="No se puede concluir">{l.no}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Advertencias({ titulo = 'Ten en cuenta' }) {
  return (
    <section className="advertencias" aria-label={titulo}>
      <h3><Icono nombre="gestion" tamano={18} /> {titulo}</h3>
      <ul>{ADVERTENCIAS.map((a) => <li key={a}>{a}</li>)}</ul>
    </section>
  );
}
