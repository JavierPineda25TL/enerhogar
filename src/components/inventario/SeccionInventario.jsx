import { AgregarEquipo } from './AgregarEquipo';
import { TablaEquipos } from './TablaEquipos';
import { BalanceConsumo } from './BalanceConsumo';
import { DiagramaPareto } from './DiagramaPareto';
import { OrigenDato } from '../ui/OrigenDato';

export function SeccionInventario({ analisis }) {
  const { equipos, total, pareto, usos, balance } = analisis;

  return (
    <section className="seccion">
      <h1>Inventario de equipos y Pareto de consumo</h1>
      <p className="entradilla">
        kWh/mes = potencia × cantidad × horas al día × uso % × 30 días ÷ 1.000.
        El Pareto separa los usos significativos de la energía: los pocos equipos que suman el 80 %.
      </p>

      <div className="inventario-grid">
        <div className="panel">
          <AgregarEquipo />
          {equipos.length > 0
            ? <TablaEquipos equipos={equipos} />
            : <p className="ayuda">Aún no hay equipos. Elige uno del catálogo o agrega uno personalizado.</p>}
          <p className="ayuda">
            Uso % es el tiempo que el compresor o el motor trabaja de verdad: una nevera ronda 35 a 45 %,
            un aire convencional 60 a 80 %. Los demás equipos suelen estar en 100 %.
          </p>
        </div>

        {pareto.length > 0 ? (
          <div className="panel">
            <BalanceConsumo balance={balance} total={total} />
            <h3>Diagrama de Pareto <OrigenDato tipo="calculado" /></h3>
            <DiagramaPareto pareto={pareto} />
            <p className="fuente">Fuente: el inventario de equipos que ingresaste · Unidad: kWh/mes estimados por equipo</p>
            <p>
              <strong>Usos significativos ({usos.length}):</strong>{' '}
              {usos.map((u) => u.nombre || 'Sin nombre').join(', ')}.
            </p>
            <p className="ayuda">En amarillo, los equipos dentro del 80 % acumulado.</p>
          </div>
        ) : (
          <div className="panel vacio">
            <h3>Diagrama de Pareto</h3>
            <p>Aparece cuando al menos un equipo tenga potencia, cantidad, horas y uso.</p>
          </div>
        )}
      </div>
    </section>
  );
}