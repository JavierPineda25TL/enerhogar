import { useHogar } from '../../hooks/useHogar';
import { CampoNumero } from '../ui/Campos';
import { TarjetaIndicador } from './TarjetaIndicador';

const DIMENSIONES = [
  { id: 'seguridad', titulo: 'Seguridad energética', sub: 'Eficiencia y ahorro' },
  { id: 'equidad', titulo: 'Equidad energética', sub: 'Acceso y asequibilidad' },
  { id: 'ambiental', titulo: 'Sostenibilidad ambiental', sub: 'Emisiones' },
];

export function SeccionIndicadores({ indicadores }) {
  const { estado, dispatch } = useHogar();

  return (
    <section className="seccion">
      <h1>Indicadores de consumo de energía</h1>
      <p className="entradilla">
        Indicadores inspirados en el enfoque de las normas ISO 50001 e ISO 50006, adaptado de forma informativa al hogar y agrupados según el trilema energético.
      </p>
      <div className="trilema">
        {DIMENSIONES.map((d) => (
          <div key={d.id} className="trilema-columna">
            <h2>{d.titulo}</h2>
            <span className="ayuda">{d.sub}</span>
            {indicadores
              .filter((ind) => ind.dimension === d.id)
              .map((ind) => <TarjetaIndicador key={ind.id} indicador={ind} />)}
            {d.id === 'ambiental' && (
              <CampoNumero id="fe" etiqueta="Factor de emisión del SIN" unidad="kg CO₂/kWh"
                valor={estado.parametros.fe}
                ayuda="UPME, factor del SIN 2024: 0,220 t CO₂/MWh"
                onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_PARAMETRO', campo: 'fe', valor })} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}