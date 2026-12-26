import { useState } from 'react';
import { HistorialInputs } from './HistorialInputs';
import { GraficoHistorial } from './GraficoHistorial';
import { Interpretacion } from './Interpretacion';
import { Tabs } from '../ui/Tabs';
import { configurarVista, COLORES } from './vistas';
import { formatoNumero as f } from '../../domain/utilidades';
import { ContextoDeclarado } from './ContextoDeclarado';

const ESTADOS = {
  corto: 'Tendencia inicial: el historial todavía es corto. Con 6 periodos o más el análisis es más confiable.',
  medio: null,
  anual: 'Tienes 12 periodos: también se comparan los últimos 6 con los 6 anteriores.',
};

const signo = (v) => (v > 0 ? '+' : '');

export function SeccionHistorial({ analisis, analisisKwh, etiquetas, diasRecibo, variaciones = [] }) {
  const [vista, setVista] = useState('tendencia');
  const [unidad, setUnidad] = useState('dia');

  // kWh por día cuando todos los periodos tienen días; si no, kWh
  const a = unidad === 'kwh' || !analisis.puedePorDia ? analisisKwh : analisis;
  const vistaReal = !a.suficienteControl ? 'tendencia' : vista;

  const opciones = [
    { id: 'tendencia', etiqueta: 'Tendencia' },
    { id: 'control', etiqueta: 'Rango habitual', deshabilitada: !a.suficienteControl },
    { id: 'cusum', etiqueta: 'CUSUM', deshabilitada: !a.suficienteControl },
  ];
  const unidades = [
    { id: 'dia', etiqueta: 'kWh por día', deshabilitada: !analisis.puedePorDia },
    { id: 'kwh', etiqueta: 'kWh' },
  ];

  return (
    <section className="seccion">
      <h1>Historial: tu consumo en el tiempo</h1>
      <p className="entradilla">
        Comparar por día (kWh/día) evita conclusiones falsas: 300 kWh en 30 días y 330 kWh en 33 días son el mismo consumo diario.
      </p>

      <div className="historial-grid">
        <div className="historial-lectura">
          {a.suficiente ? (
            <div className="panel">
              {ESTADOS[a.estado] && <p className="ayuda">{ESTADOS[a.estado]}</p>}
              <div className="controles-grafico">
                <Tabs opciones={unidades} activa={a.porDia ? 'dia' : 'kwh'} onCambio={setUnidad} etiqueta="Unidad del gráfico" />
                <Tabs opciones={opciones} activa={vistaReal} onCambio={setVista} etiqueta="Tipo de gráfico" />
              </div>
              {!a.suficienteControl && (
                <p className="ayuda">Con 6 periodos o más se activan el rango habitual y la CUSUM.</p>
              )}
              <GraficoHistorial analisis={a} vista={vistaReal} etiquetas={etiquetas} />
              <Leyenda analisis={a} vista={vistaReal} />
              <Interpretacion analisis={a} vista={vistaReal} etiquetas={etiquetas} />
            </div>
          ) : (
            <SinSuficientes analisis={a} etiquetas={etiquetas} />
          )}
          {analisis.avisoDias && <p className="aviso">{analisis.avisoDias}</p>}
          {analisis.excluidos > 0 && (
            <p className="aviso">
              {analisis.excluidos === 1 ? 'Un periodo tiene' : `${analisis.excluidos} periodos tienen`} lectura estimada,
              promedio o de ajuste: se muestran rayados o con punto hueco y no entran en tu historial de referencia.
            </p>
          )}

          {analisis.comparacion && <Comparacion c={analisis.comparacion} etiquetas={etiquetas} />}
          {variaciones.length > 0 && <MensajesVariacion variaciones={variaciones} />}
        </div>
        <HistorialInputs etiquetas={etiquetas} diasRecibo={diasRecibo} puntos={analisis.puntos} />
      </div>
    </section>
  );
}

function Comparacion({ c, etiquetas }) {
  const v = c.variacionKwhDia ?? c.variacionKwh;
  if (v === null) return null;
  return (
    <div className="panel comparacion">
      <h3>Variación del consumo facturado: {etiquetas[c.indiceActual]} frente a {etiquetas[c.indiceAnterior]}</h3>
      <p>
        {c.variacionKwhDia !== null
          ? <><strong>{signo(c.variacionKwhDia)}{f(c.variacionKwhDia)} %</strong> en kWh por día ({f(c.kwhDiaAnterior)} → {f(c.kwhDiaActual)} kWh/día). En kWh totales: {signo(c.variacionKwh)}{f(c.variacionKwh)} %.</>
          : <><strong>{signo(c.variacionKwh)}{f(c.variacionKwh)} %</strong> en kWh totales.</>}
        {c.diferenciaDias !== null && c.diferenciaDias !== 0 && ` Diferencia de duración: ${signo(c.diferenciaDias)}${c.diferenciaDias} días.`}
      </p>
      {c.variacionKwhDia !== null && <AntesYAhora c={c} etiquetas={etiquetas} />}
      {c.aviso && <p className="nivel medio">{c.aviso}</p>}
    </div>
  );
}

// Los dos periodos dibujados a la misma escala
function AntesYAhora({ c, etiquetas }) {
  const max = Math.max(c.kwhDiaAnterior, c.kwhDiaActual) || 1;
  const filas = [
    { i: c.indiceAnterior, valor: c.kwhDiaAnterior },
    { i: c.indiceActual, valor: c.kwhDiaActual, actual: true },
  ];
  return (
    <dl className="antes-ahora">
      {filas.map((x) => (
        <div key={x.i}>
          <dt>{etiquetas[x.i]}</dt>
          <dd>
            <i className={x.actual ? 'actual' : undefined} style={{ transform: `scaleX(${x.valor / max})` }} />
            <span>{f(x.valor)} kWh/día</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SinSuficientes({ analisis: a, etiquetas }) {
  if (a.sinReales) {
    return (
      <div className="panel vacio">
        <h3>Sin periodos con lectura real</h3>
        <p>Todos los periodos son estimados, promedio o ajuste. Necesitas al menos uno con lectura real para tener una referencia.</p>
      </div>
    );
  }
  if (a.n === 0) {
    return (
      <div className="panel vacio">
        <h3>Aún no hay periodos</h3>
        <p>Ingresa el consumo de tu recibo actual y, si los tienes, el de los periodos anteriores.</p>
      </div>
    );
  }
  return (
    <div className="panel vacio">
      <h3>Por ahora solo se explica el periodo actual</h3>
      {a.puntos.map((p) => (
        <p key={p.indice}>
          {etiquetas[p.indice]}: {f(p.kwh)} kWh{p.dias !== null && ` en ${f(p.dias)} días = ${f(p.kwhDia)} kWh por día`}.
        </p>
      ))}
      <p className="ayuda">Agrega al menos 3 periodos para ver la tendencia. Llevas {a.n}.</p>
    </div>
  );
}

function Leyenda({ analisis, vista }) {
  const { nombreSerie, refs, noReales } = configurarVista(analisis, vista);
  const series = vista === 'tendencia'
    ? [{ nombre: 'Periodo actual', color: COLORES.actual }, { nombre: 'Periodos anteriores', color: COLORES.serie }]
    : [{ nombre: nombreSerie, color: COLORES.serie }];
  const items = [...series, ...refs.map((r) => ({ ...r, linea: true }))];
  return (
    <div className="leyenda">
      {items.map((it) => (
        <span key={it.nombre}><i className={it.linea ? 'muestra-linea' : 'muestra-serie'} style={{ color: it.color }} />{it.nombre}</span>
      ))}
      {noReales.size > 0 && (
        <span><i className="muestra-rayas" />Lectura estimada, promedio o ajuste (no entra en la referencia)</span>
      )}
    </div>
  );
}

function MensajesVariacion({ variaciones }) {
  return (
    <div className="panel">
      <h3>Periodos que cambiaron 10 % o más</h3>
      <ul className="mensajes-variacion">
        {variaciones.map((v) => (
          <li key={v.indice}>
            <p>{v.texto}</p>
            <ContextoDeclarado motivos={v.motivos} nota={v.nota} />
          </li>
        ))}
      </ul>
      <p className="ayuda">Puedes marcar qué cambió en la tabla de periodos. Es opcional.</p>
    </div>
  );
}
