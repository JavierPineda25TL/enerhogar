import { useHogar } from '../../hooks/useHogar';
import { CampoNumero, CampoSelect } from '../ui/Campos';
import { MESES } from '../../domain/constantes';
import { LECTURAS, esLecturaReal } from '../../domain/periodos';
import { UMBRAL_VARIACION } from '../../domain/seguimiento';
import { ContextoPeriodo } from './ContextoPeriodo';

const OPCIONES_MES = MESES.map((m, i) => ({ valor: String(i), etiqueta: m }));

export function HistorialInputs({ etiquetas, diasRecibo, puntos = [] }) {
  const variaciones = new Map(puntos.map((p) => [p.indice, p.variacion]));
  const { estado, dispatch } = useHogar();
  const cambiar = (indice, campo) => (valor) =>
    dispatch({ tipo: 'ACTUALIZAR_HISTORIAL', indice, campo, valor });

  return (
    <div className="panel">
      <h3>Historial de tus facturas</h3>
      <p className="ayuda">
        Copia de cada factura el consumo (kWh), los días facturados y el tipo de lectura. Deja vacíos
        los periodos que no tengas. El último es el periodo de tu recibo actual.
      </p>
      <div className="grid-campos">
        <CampoSelect id="mes" etiqueta="Mes del recibo" vacio="Según la fecha de fin o el mes actual"
          valor={estado.recibo.mes} opciones={OPCIONES_MES}
          onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo: 'mes', valor })} />
      </div>
      <div className="grid-periodos">
        {estado.historial.map((p, i) => {
          const actual = i === 11;
          const diasAuto = actual && p.dias === '' && diasRecibo !== null ? String(diasRecibo) : '';
          return (
            <fieldset key={i} className={`periodo ${actual ? 'periodo-actual' : ''} ${esLecturaReal(p.tipoLectura) ? '' : 'periodo-no-real'}`}>
              <legend>{etiquetas[i]}{actual && ' · periodo actual'}</legend>
              <CampoNumero id={`hist-kwh-${i}`} etiqueta="Consumo" unidad="kWh"
                valor={p.kwh} onCambio={cambiar(i, 'kwh')} />
              <CampoNumero id={`hist-dias-${i}`} etiqueta="Días facturados" unidad="días"
                valor={p.dias} placeholder={diasAuto} onCambio={cambiar(i, 'dias')}
                ayuda={diasAuto ? 'Tomado de las fechas del recibo' : undefined} />
              <CampoSelect id={`hist-lectura-${i}`} etiqueta="Tipo de lectura" vacio="Sin indicar"
                valor={p.tipoLectura} opciones={LECTURAS} onCambio={cambiar(i, 'tipoLectura')} />
              {Math.abs(variaciones.get(i) ?? 0) >= UMBRAL_VARIACION && (
                <ContextoPeriodo indice={i} periodo={p} variacion={variaciones.get(i)} />
              )}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
