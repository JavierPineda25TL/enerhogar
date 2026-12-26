import { TarjetaMedida } from './TarjetaMedida';
import { ResumenAhorro } from './ResumenAhorro';
import { MetaEnergetica } from './MetaEnergetica';
import { RegistroAcciones } from './RegistroAcciones';
import { Advertencias } from '../ui/Limites';
import { OrigenDato } from '../ui/OrigenDato';

export function SeccionMedidas({ medidas, acciones }) {
  const { disponibles, resumen, meta } = medidas;
  const realizada = (id) => acciones.find((a) => a.medidaId === id);

  return (
    <section className="seccion">
      <h1>Medidas de ahorro y acciones</h1>
      <p className="entradilla">
        Planear, hacer y verificar: elige medidas, registra cuándo las hiciste y mira cómo cambia tu consumo por día.
        Solo aparecen las medidas que aplican a tus equipos. El ahorro se valora al costo del siguiente kWh.
      </p>

      <div className="inventario-grid">
        <div className="lista-medidas">
          {disponibles.length > 0
            ? disponibles.map((m) => <TarjetaMedida key={m.id} medida={m} realizada={realizada(m.id)} />)
            : (
              <div className="panel vacio">
                <p>Agrega equipos con su consumo al inventario para ver qué medidas aplican. También puedes registrar una acción libre abajo.</p>
              </div>
            )}
        </div>
        <div className="panel">
          <h3>Ahorro combinado <OrigenDato tipo="estimacion" /></h3>
          <ResumenAhorro resumen={resumen} />
          <MetaEnergetica meta={meta} />
        </div>
      </div>

      <RegistroAcciones acciones={acciones} />
      <Advertencias />
    </section>
  );
}
