import { formatoNumero as f } from '../../domain/utilidades';

export function DiagramaPareto({ pareto }) {
  const max = pareto[0]?.kwh ?? 1;

  return (
    <div className="pareto">
      <div className="pareto-fila pareto-cabecera">
        <span>Equipo</span><span></span><span>kWh/mes</span><span>Acum.</span>
      </div>
      {pareto.map((p) => (
        <div key={p.id} className="pareto-fila">
          <span className="pareto-nombre">{p.nombre || 'Sin nombre'}</span>
          <div className="pareto-barra">
            <span className={p.esUSE ? 'use' : ''} style={{ width: `${(p.kwh / max) * 100}%` }} />
          </div>
          <span className="valor">{f(p.kwh)}</span>
          <span className="valor ayuda">{f(p.acumulado)} %</span>
        </div>
      ))}
    </div>
  );
}