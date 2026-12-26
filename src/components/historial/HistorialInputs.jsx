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
        los periodos que no tengas. El último es el de tu recibo actual: si escribiste sus fechas, los días se llenan solos.
      </p>
      <div className="grid-campos">
        <CampoSelect id="mes" ancho etiqueta="Mes del recibo" vacio="Según la fecha de fin o el mes actual"
          valor={estado.recibo.mes} opciones={OPCIONES_MES}
          onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo: 'mes', valor })} />
      </div>
      <div className="tabla-periodos">
        <div className="fila-periodo fila-cabecera" aria-hidden="true">
          <span>Periodo</span><span>Consumo (kWh)</span><span>Días</span><span>Lectura</span>
        </div>
        {estado.historial.map((p, i) => {
          const actual = i === 11;
          const diasAuto = actual && p.dias === '' && diasRecibo !== null ? String(diasRecibo) : '';
          return (
            <div key={i} role="group" aria-label={`${etiquetas[i]}${actual ? ', periodo actual' : ''}`}
              className={`fila-periodo ${actual ? 'fila-actual' : ''} ${esLecturaReal(p.tipoLectura) ? '' : 'fila-no-real'}`}>
              <span className="nombre-periodo">{etiquetas[i]}{actual && <small>actual</small>}</span>
              <CampoNumero id={`hist-kwh-${i}`} etiqueta="Consumo en kWh" compacto
                valor={p.kwh} onCambio={cambiar(i, 'kwh')} />
              <CampoNumero id={`hist-dias-${i}`} etiqueta="Días facturados" compacto
                valor={p.dias} placeholder={diasAuto} onCambio={cambiar(i, 'dias')} />
              <CampoSelect id={`hist-lectura-${i}`} etiqueta="Tipo de lectura" vacio="Sin indicar" compacto
                valor={p.tipoLectura} opciones={LECTURAS} onCambio={cambiar(i, 'tipoLectura')} />
              {Math.abs(variaciones.get(i) ?? 0) >= UMBRAL_VARIACION && (
                <ContextoPeriodo indice={i} periodo={p} variacion={variaciones.get(i)} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
