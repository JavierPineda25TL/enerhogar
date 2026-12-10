import { useContador } from '../../hooks/useContador';
import { aNumero, formatoNumero, formatoPesos } from '../../domain/utilidades';
import { ESCALA } from '../../domain/constantes';
import { Icono } from '../ui/Icono';
import { OrigenDato } from '../ui/OrigenDato';
import { SECCIONES, progreso } from '../layout/secciones';

function Numero({ valor, formato = formatoNumero }) {
  const animado = useContador(valor);
  return animado === null ? '—' : formato(animado);
}

function Kpi({ titulo, icono, destino, onIr, listo, pendiente, children, sub, acento, origen }) {
  return (
    <button type="button" className={`kpi ${listo ? '' : 'kpi-pendiente'}`}
      style={acento ? { '--acento': acento } : undefined}
      onClick={() => onIr(destino)}>
      <span className="kpi-cabecera">
        <span className="kpi-icono"><Icono nombre={icono} tamano={18} /></span>
        <span className="kpi-titulo">{titulo}</span>
      </span>
      {listo ? (
        <>
          <span className="kpi-valor">{children}</span>
          {sub && <span className="kpi-sub">{sub}</span>}
          {origen && <span><OrigenDato tipo={origen} /></span>}
        </>
      ) : (
        <span className="kpi-sub">{pendiente}</span>
      )}
      <span className="kpi-ir">{listo ? 'Ver detalle' : 'Completar'} <Icono nombre="derecha" tamano={14} /></span>
    </button>
  );
}

function Anillo({ hechas, total }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="anillo">
      <svg viewBox="0 0 110 110" width="132" height="132" aria-hidden="true">
        <defs>
          <linearGradient id="grad-anillo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38c8ff" />
            <stop offset="100%" stopColor="#1565d8" />
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r={r} className="anillo-fondo" />
        <circle cx="55" cy="55" r={r} className="anillo-valor"
          stroke="url(#grad-anillo)"
          strokeDasharray={c} strokeDashoffset={c * (1 - hechas / total)} />
      </svg>
      <div className="anillo-texto">
        <b>{hechas}/{total}</b>
        <small>nivel básico</small>
      </div>
    </div>
  );
}

function MiniHistorial({ historial, etiquetas, onIr }) {
  const max = Math.max(1, ...historial.puntos.map((p) => p.valor));
  const porIndice = new Map(historial.puntos.map((p) => [p.indice, p]));

  return (
    <button type="button" className="panel mini-historial" onClick={() => onIr('historial')}>
      <span className="kpi-cabecera">
        <span className="kpi-icono"><Icono nombre="historial" tamano={18} /></span>
        <span className="kpi-titulo">Consumo de los últimos 12 periodos ({historial.unidad})</span>
      </span>
      <span className="mini-barras">
        {etiquetas.map((e, i) => {
          const p = porIndice.get(i);
          const v = p?.valor;
          return (
            <span key={i} className="mini-col" title={v === undefined ? `${e}: sin dato` : `${e}: ${formatoNumero(v)} ${historial.unidad}${p.real ? '' : ' (lectura no real)'}`}>
              <span className={`mini-barra ${i === 11 ? 'actual' : ''} ${v === undefined ? 'vacia' : ''} ${p && !p.real ? 'no-real' : ''}`}
                style={{ height: `${v === undefined ? 6 : Math.max(6, (v / max) * 100)}%`, animationDelay: `${i * 40}ms` }} />
              <small>{e}</small>
            </span>
          );
        })}
      </span>
      {historial.suficiente
        ? <span className="kpi-sub">Historial de referencia: <b>{formatoNumero(historial.lineaBase)} {historial.unidad}</b> · {historial.n} periodos · Fuente: datos de tus facturas</span>
        : <span className="kpi-sub">Registra al menos 3 periodos para calcular tu historial de referencia.</span>}
    </button>
  );
}

export function PanelResumen({ estado, r, completas, onIr }) {
  const kwh = aNumero(estado.recibo.kwh);
  const { basico, avanzado } = progreso(completas);
  const pendientes = SECCIONES.filter((s) => s.nivel === 'basico' && s.id in completas && !completas[s.id]);
  const clase = r.clasificacion ? ESCALA[r.clasificacion.indice] : null;
  const ahorro = r.medidas.resumen;
  const c = r.historial.comparacion;
  const variacion = c ? (c.variacionKwhDia ?? c.variacionKwh) : null;
  const total = r.comparacionRecibo.totalPagar;

  return (
    <div className="resumen-panel">
      <div className="heroe">
        <div className="heroe-texto">
          <span className="ceja"><Icono nombre="rayo" tamano={14} /> Información sobre tu consumo de energía</span>
          <h2>Entiende tu factura y sigue tu consumo</h2>
          <p>
            Cuánto consumes por día, cuánto pagas y qué parte es energía, cómo cambia tu consumo entre periodos
            y qué puedes revisar. Completa el nivel básico y exporta el informe en PDF.
          </p>
          {pendientes.length > 0 ? (
            <button type="button" className="boton-brillo" onClick={() => onIr(pendientes[0].id)}>
              <span>{basico.hechas === 0 ? 'Empezar con tu recibo' : `Continuar: ${pendientes[0].etiqueta}`}</span>
              <Icono nombre="derecha" tamano={18} />
            </button>
          ) : (
            <p className="heroe-listo"><Icono nombre="check" tamano={16} /> Nivel básico completo. Ya puedes exportar tu informe.</p>
          )}
        </div>
        <Anillo hechas={basico.hechas} total={basico.total} />
      </div>

      <h3 className="titulo-grupo">Nivel básico</h3>
      <div className="kpis">
        <Kpi titulo="Consumo del periodo" icono="rayo" destino="recibo" onIr={onIr} origen="recibo"
          listo={kwh !== null} pendiente="Ingresa el consumo de tu recibo."
          sub={r.dias !== null && `${formatoNumero(r.dias)} días facturados`}>
          <Numero valor={kwh} /> <small>kWh</small>
        </Kpi>

        <Kpi titulo="Consumo diario promedio" icono="calendario" destino="recibo" onIr={onIr} origen="calculado"
          listo={kwh !== null && r.dias > 0} pendiente="Necesita el consumo y los días facturados (o las fechas del periodo).">
          <Numero valor={kwh !== null && r.dias > 0 ? kwh / r.dias : null} /> <small>kWh/día</small>
        </Kpi>

        {total !== null ? (
          <Kpi titulo="Total a pagar" icono="recibo" destino="recibo" onIr={onIr} origen="recibo" listo
            sub={r.comparacionRecibo.otrosConceptos !== null && `Otros conceptos: ${formatoPesos(r.comparacionRecibo.otrosConceptos)}`}>
            <Numero valor={total} formato={formatoPesos} />
          </Kpi>
        ) : (
          <Kpi titulo="Energía estimada" icono="recibo" destino="recibo" onIr={onIr} origen="estimacion"
            listo={Boolean(r.factura.resultado)}
            pendiente={`Falta: ${r.factura.faltan?.join(', ') || 'datos del recibo'}.`}
            sub="Escribe el total a pagar para separar otros cobros">
            <Numero valor={r.factura.resultado?.total ?? null} formato={formatoPesos} />
          </Kpi>
        )}

        <Kpi titulo="Variación frente al periodo anterior" icono="historial" destino="historial" onIr={onIr} origen="calculado"
          listo={variacion !== null} pendiente="Registra al menos dos periodos en el historial."
          sub={c && (c.aviso ?? (c.variacionKwhDia !== null ? 'En kWh por día' : 'En kWh'))}>
          {variacion > 0 ? '+' : ''}<Numero valor={variacion} /> <small>%</small>
        </Kpi>

        <Kpi titulo="Escala orientativa A–G" icono="indicadores" destino="recibo" onIr={onIr} origen="calculado"
          listo={Boolean(clase)} acento={clase?.color}
          pendiente="Necesita consumo y número de personas."
          sub={r.clasificacion && `${formatoNumero(r.clasificacion.kwhPersona)} kWh por persona · no es una etiqueta oficial`}>
          <span className="kpi-letra">{clase?.letra}</span>
        </Kpi>
      </div>

      <MiniHistorial historial={r.historial} etiquetas={r.etiquetas} onIr={onIr} />

      <h3 className="titulo-grupo">Gestión avanzada <small>· opcional · {avanzado.hechas} de {avanzado.total}</small></h3>
      <div className="kpis">
        <Kpi titulo="Equipos registrados" icono="equipos" destino="equipos" onIr={onIr} origen="calculado"
          listo={r.inventario.equipos.length > 0} pendiente="Agrega tus electrodomésticos."
          sub={r.inventario.usos.length > 0 && `${r.inventario.usos.length} usos significativos`}>
          <Numero valor={r.inventario.equipos.length} />
        </Kpi>

        <Kpi titulo="Ahorro mensual estimado" icono="medidas" destino="medidas" onIr={onIr} origen="estimacion"
          listo={ahorro.cantidad > 0} pendiente="Elige medidas de ahorro."
          sub={`${formatoNumero(ahorro.ahorro)} kWh/mes con ${ahorro.cantidad} ${ahorro.cantidad === 1 ? 'medida' : 'medidas'}`}>
          {ahorro.ahorroPesos === null
            ? <><Numero valor={ahorro.ahorro} /> <small>kWh</small></>
            : <Numero valor={ahorro.ahorroPesos} formato={formatoPesos} />}
        </Kpi>

        <Kpi titulo="Acciones registradas" icono="check" destino="medidas" onIr={onIr}
          listo={r.acciones.length > 0} pendiente="Registra lo que hiciste para seguir su efecto."
          sub={r.acciones.length > 0 && `Última: ${r.acciones.at(-1).descripcion || 'sin descripción'}`}>
          <Numero valor={r.acciones.length} />
        </Kpi>

        <Kpi titulo="Sistema solar" icono="solar" destino="solar" onIr={onIr} origen="estimacion"
          listo={Boolean(r.solar.resultado)} pendiente="Dimensiona tu sistema fotovoltaico."
          sub={r.solar.resultado && `${r.solar.resultado.paneles} paneles`}>
          <Numero valor={r.solar.resultado?.kwpInstalado ?? null} /> <small>kWp</small>
        </Kpi>
      </div>
    </div>
  );
}
