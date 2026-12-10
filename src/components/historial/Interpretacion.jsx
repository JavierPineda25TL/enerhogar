import { formatoNumero as f } from '../../domain/utilidades';

const PREGUNTA = '¿Cambió el número de personas, el uso del aire acondicionado o algún equipo?';

export function Interpretacion({ analisis: a, vista, etiquetas }) {
  const mes = (p) => etiquetas[p.indice];
  const u = a.unidad;

  if (vista === 'control') {
    const fuera = a.fueraDeControl;
    return (
      <div>
        <h3>
          {fuera.length
            ? `Periodos con consumo inusual: vale la pena revisarlos (${fuera.map(mes).join(', ')})`
            : 'Ningún periodo se sale del rango habitual'}
        </h3>
        <p>Promedio {f(a.media)} {u}, desviación {f(a.desviacion)} {u}. Rango habitual: {f(a.lcl)} a {f(a.ucl)} {u}.</p>
        <p>
          Un periodo fuera del rango habitual es una señal para revisar, no un diagnóstico. {PREGUNTA}{' '}
          Dentro del rango, la variación es la normal de tu hogar.
        </p>
      </div>
    );
  }

  if (vista === 'cusum') {
    const ultimo = a.cusum.at(-1).acumulado;
    const cambio = a.cusum.length >= 4 ? ultimo - a.cusum.at(-4).acumulado : null;
    return (
      <div>
        <h3>
          {ultimo > 0
            ? `Acumulas ${f(ultimo)} ${u} por encima de tu referencia`
            : `Acumulas ${f(-ultimo)} ${u} por debajo de tu referencia`}
        </h3>
        <p>
          La CUSUM suma periodo a periodo la diferencia entre el consumo y tu historial de referencia.
          Si la curva sube, el consumo facturado está por encima de la referencia; si baja, está por debajo.
        </p>
        {cambio !== null && (
          <p>
            En los últimos tres periodos la curva {cambio > 0
              ? `sube ${f(cambio)} ${u}: el consumo facturado sube frente a tu referencia.`
              : `baja ${f(-cambio)} ${u}: el consumo facturado baja frente a tu referencia.`}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <h3>Pico en {mes(a.pico)} con {f(a.pico.valor)} {u}</h3>
      <p>
        Mínimo en {mes(a.minimo)} con {f(a.minimo.valor)} {u}: una diferencia de{' '}
        {f(a.pico.valor - a.minimo.valor)} {u} entre periodos.
      </p>
      <p>
        Historial de referencia: {f(a.lineaBase)} {u}, promedio de los primeros {a.mesesEnBase} periodos
        con lectura real. Promedio de todo el historial: {f(a.media)} {u} ({a.n} periodos).
      </p>
      {a.anual && (
        <p>
          Últimos 6 periodos: {f(a.anual.recientes)} {u} en promedio, frente a {f(a.anual.anteriores)} {u} en
          los 6 anteriores ({a.anual.variacion > 0 ? '+' : ''}{f(a.anual.variacion)} %).
        </p>
      )}
    </div>
  );
}
