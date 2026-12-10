import { FilaEquipo } from './FilaEquipo';

export function TablaEquipos({ equipos }) {
  return (
    <div className="tabla-scroll">
      <table className="tabla-equipos">
        <thead>
          <tr>
            <th>Equipo</th><th>Potencia (W)</th><th>Cantidad</th>
            <th>Horas/día</th><th>Uso %</th><th>kWh/mes</th><th></th>
          </tr>
        </thead>
        <tbody>
          {equipos.map((e) => <FilaEquipo key={e.id} equipo={e} />)}
        </tbody>
      </table>
    </div>
  );
}