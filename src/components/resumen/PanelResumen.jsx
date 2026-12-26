import { formatoNumero, formatoPesos } from '../../domain/utilidades';
import { Icono } from '../ui/Icono';
import { OrigenDato } from '../ui/OrigenDato';
import { GraficoHistorial } from '../historial/GraficoHistorial';
import { SECCIONES } from '../layout/secciones';
import { LecturaRecibo } from './LecturaRecibo';
import { EscalaTira } from './EscalaTira';

function ResumenHistorial({ historial: h, etiquetas, onIr }) {
  return (
    <section className="panel">
      <h2>Tu consumo, periodo a periodo</h2>
      {h.suficiente ? (
        <>
          <p className="ayuda">
            La línea punteada es tu referencia: el promedio de tus primeros {h.mesesEnBase} periodos con lectura real.
          </p>
          <GraficoHistorial analisis={h} vista="tendencia" etiquetas={etiquetas} bajo />
        </>
      ) : (
        <p>
          {h.n === 0 ? 'Todavía no hay periodos.' : `Llevas ${h.n} ${h.n === 1 ? 'periodo' : 'periodos'}.`}{' '}
          {h.sinReales
            ? 'Necesitas al menos uno con lectura real para tener una referencia.'
            : 'Con tres aparece aquí el gráfico. Casi todas las facturas traen el consumo de los meses anteriores.'}
        </p>
      )}
      <button type="button" className="enlace" onClick={() => onIr('historial')}>
        {h.suficiente ? 'Ver el historial completo' : 'Agregar periodos'}
      </button>
    </section>
  );
}

function Fila({ icono, titulo, destino, onIr, listo, pendiente, valor, detalle, origen }) {
  return (
    <li>
      <button type="button" className="fila-avanzada" onClick={() => onIr(destino)}>
        <Icono nombre={icono} />
        <span className="fila-titulo">{titulo}</span>
        {listo ? (
          <>
            <span className="fila-detalle">{detalle} {origen && <OrigenDato tipo={origen} />}</span>
            <b>{valor}</b>
          </>
        ) : <span className="fila-detalle">{pendiente}</span>}
        <Icono nombre="derecha" tamano={18} />
      </button>
    </li>
  );
}

export function PanelResumen({ r, completas, onIr }) {
  const pendiente = SECCIONES.find((s) => s.nivel === 'basico' && s.id in completas && !completas[s.id]);
  const ahorro = r.medidas.resumen;
  const equipos = r.inventario.equipos.length;
  const usos = r.inventario.usos.length;
  const acciones = r.acciones.length;
  const solar = r.solar.resultado;

  return (
    <div className="resumen-panel">
      <LecturaRecibo r={r} pendiente={pendiente} onIr={onIr} />

      <div className="resumen-grid">
        <ResumenHistorial historial={r.historial} etiquetas={r.etiquetas} onIr={onIr} />
        <EscalaTira clasificacion={r.clasificacion} onIr={onIr} />
      </div>

      <section className="panel">
        <h2>Para gastar menos</h2>
        <p className="ayuda">Opcional. Averigua qué equipos pesan más y qué puedes cambiar.</p>
        <ul className="lista-avanzada">
          <Fila icono="equipos" titulo="Equipos" destino="equipos" onIr={onIr}
            listo={equipos > 0} pendiente="Agrega tus electrodomésticos"
            valor={equipos} origen={usos > 0 ? 'calculado' : undefined}
            detalle={usos === 0 ? 'Falta escribir las horas de uso' : `${usos} ${usos === 1 ? 'suma' : 'suman'} el 80 % del consumo`} />
          <Fila icono="medidas" titulo="Ahorro al mes" destino="medidas" onIr={onIr}
            listo={ahorro.cantidad > 0} pendiente="Elige medidas de ahorro"
            valor={ahorro.ahorroPesos === null ? `${formatoNumero(ahorro.ahorro)} kWh` : formatoPesos(ahorro.ahorroPesos)}
            origen="estimacion"
            detalle={`${formatoNumero(ahorro.ahorro)} kWh con ${ahorro.cantidad} ${ahorro.cantidad === 1 ? 'medida' : 'medidas'}`} />
          <Fila icono="check" titulo="Acciones hechas" destino="medidas" onIr={onIr}
            listo={acciones > 0} pendiente="Registra lo que cambiaste en casa"
            valor={acciones} detalle={acciones > 0 && `Última: ${r.acciones.at(-1).descripcion || 'sin descripción'}`} />
          <Fila icono="solar" titulo="Energía solar" destino="solar" onIr={onIr}
            listo={Boolean(solar)} pendiente="Calcula el sistema que necesitas"
            valor={solar && `${formatoNumero(solar.kwpInstalado)} kWp`} origen="estimacion"
            detalle={solar && `${solar.paneles} ${solar.paneles === 1 ? 'panel' : 'paneles'}`} />
        </ul>
      </section>
    </div>
  );
}
