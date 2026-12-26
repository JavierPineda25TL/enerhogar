import { OrigenDato } from '../ui/OrigenDato';
import { LimitesRecibo, Advertencias } from '../ui/Limites';
import { MarcoNormativo } from '../ui/MarcoNormativo';
import { ContextoDeclarado } from '../historial/ContextoDeclarado';
import { LECTURAS } from '../../domain/periodos';
import { TIPOS_USUARIO } from '../../domain/constantes';
import { FUNDAMENTOS } from '../../domain/limites';
import { aNumero, formatoNumero as f, formatoPesos as p } from '../../domain/utilidades';

const etiquetaDe = (lista, valor) => lista.find((o) => o.valor === valor)?.etiqueta ?? null;
const signo = (v) => (v > 0 ? '+' : '');

function Fila({ etiqueta, valor, origen }) {
  if (valor === null || valor === undefined || valor === '') return null;
  return (
    <tr>
      <td>{etiqueta}</td>
      <td className="valor">{valor}</td>
      <td className="col-origen">{origen && <OrigenDato tipo={origen} />}</td>
    </tr>
  );
}

// Hoja de datos del informe: solo se ve al imprimir / exportar a PDF.
// No incluye datos que identifiquen a la persona.
export function InformeDetalle({ recibo, r }) {
  const E = aNumero(recibo.kwh);
  const c = r.comparacionRecibo;
  const h = r.historial;
  const comp = h.comparacion;
  const diasManual = aNumero(recibo.dias) !== null;

  return (
    <section className="informe-solo informe-detalle" aria-hidden="true">
      <h2>Datos del periodo y de la factura</h2>
      <table className="desglose tabla-informe">
        <tbody>
          <Fila etiqueta="Tipo de usuario" valor={etiquetaDe(TIPOS_USUARIO, recibo.tipoUsuario)} origen="recibo" />
          <Fila etiqueta="Periodo facturado" origen="recibo"
            valor={recibo.fechaInicio && recibo.fechaFin ? `${recibo.fechaInicio} a ${recibo.fechaFin}` : null} />
          <Fila etiqueta="Días facturados" valor={r.dias !== null ? `${f(r.dias)} días` : null} origen={diasManual ? 'recibo' : 'calculado'} />
          <Fila etiqueta="Tipo de lectura" valor={etiquetaDe(LECTURAS, recibo.tipoLectura)} origen="recibo" />
          <Fila etiqueta="Consumo del periodo" valor={E !== null ? `${f(E)} kWh` : null} origen="recibo" />
          <Fila etiqueta="Consumo diario promedio" valor={E !== null && r.dias > 0 ? `${f(E / r.dias)} kWh/día` : null} origen="calculado" />
          <Fila etiqueta="Comercializador" valor={recibo.comercializador || null} origen="recibo" />
          <Fila etiqueta="Total a pagar del recibo" valor={c.totalPagar !== null ? p(c.totalPagar) : null} origen="recibo" />
          <Fila etiqueta="Valor del servicio de energía" valor={c.energiaRecibo !== null ? p(c.energiaRecibo) : null} origen="recibo" />
          <Fila etiqueta="Cuotas, mora y ajustes dentro de la energía" valor={c.cargosEnergia !== 0 ? p(c.cargosEnergia) : null} origen="recibo" />
          {c.partesOtros.map((x) => <Fila key={x.concepto} etiqueta={x.concepto} valor={p(x.valor)} origen={x.concepto === 'Sin identificar' ? 'calculado' : 'recibo'} />)}
          <Fila etiqueta="Otros conceptos de la factura" valor={c.otrosConceptos !== null ? p(c.otrosConceptos) : null} origen="calculado" />
          <Fila etiqueta="Costo unitario aparente" valor={c.costoUnitarioAparente !== null ? `${p(c.costoUnitarioAparente)} por kWh` : null} origen="calculado" />
          <Fila etiqueta="Energía estimada por la app" valor={r.factura.resultado ? p(r.factura.resultado.total) : null} origen="estimacion" />
        </tbody>
      </table>
      {c.totalPagar !== null && c.energiaRecibo === null && (
        <p className="ayuda">El recibo no separa el valor de la energía: el total incluye otros conceptos y no se usa como precio del kWh.</p>
      )}
      {c.aviso && <p className="ayuda">{c.aviso}</p>}

      <h3>Historial y variaciones</h3>
      <table className="desglose tabla-informe">
        <tbody>
          <Fila etiqueta="Periodos registrados" valor={h.n > 0 ? `${h.n}${h.excluidos ? ` (${h.excluidos} con lectura no real, fuera de la referencia)` : ''}` : null} origen="recibo" />
          <Fila etiqueta="Historial de referencia" valor={h.suficiente ? `${f(h.lineaBase)} ${h.unidad} (${h.mesesEnBase} periodos)` : null} origen="calculado" />
          <Fila etiqueta="Variación del consumo facturado frente al periodo anterior" origen="calculado"
            valor={comp && (comp.variacionKwhDia ?? comp.variacionKwh) !== null
              ? `${signo(comp.variacionKwhDia ?? comp.variacionKwh)}${f(comp.variacionKwhDia ?? comp.variacionKwh)} % ${comp.variacionKwhDia !== null ? 'en kWh/día' : 'en kWh'}`
              : null} />
        </tbody>
      </table>
      {h.avisoDias && <p className="ayuda">{h.avisoDias}</p>}
      {comp?.aviso && <p className="ayuda">{comp.aviso}</p>}
      {r.variaciones.length > 0 && (
        <ul className="mensajes-variacion">
          {r.variaciones.map((v) => (
            <li key={v.indice}>
              <p>{v.texto}</p>
              <ContextoDeclarado motivos={v.motivos} nota={v.nota} />
            </li>
          ))}
        </ul>
      )}

      {r.acciones.length > 0 && (
        <>
          <h3>Acciones registradas</h3>
          <table className="desglose tabla-informe">
            <thead>
              <tr><th>Acción</th><th>Fecha</th><th>Antes → después (kWh/día)</th></tr>
            </thead>
            <tbody>
              {r.acciones.map((a) => {
                const ev = a.evaluacion.resultado;
                return (
                  <tr key={a.id}>
                    <td>{a.descripcion || 'Sin descripción'}{aNumero(a.costo) !== null && ` · ${p(aNumero(a.costo))}`}</td>
                    <td>{a.fecha || '—'}</td>
                    <td>
                      {ev
                        ? <>{f(ev.antes)} → {f(ev.despues)} ({signo(ev.variacionPct)}{f(ev.variacionPct)} %) <OrigenDato tipo="calculado" /></>
                        : `Falta: ${a.evaluacion.faltan.join('; ')}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="ayuda">La coincidencia en el tiempo no prueba que el cambio se deba a esta acción. Otros factores (clima, personas, horarios) también influyen.</p>
        </>
      )}
    </section>
  );
}

export function InformeCierre() {
  return (
    <section className="informe-solo informe-cierre" aria-hidden="true">
      <h2>Alcance, advertencias y marco normativo</h2>
      <LimitesRecibo />
      <Advertencias />
      <h3>En qué se apoyan los cálculos</h3>
      <ul>{FUNDAMENTOS.map((t) => <li key={t}>{t}</li>)}</ul>
      <MarcoNormativo />
      <p className="ayuda">
        Informe informativo generado en el navegador. Las cifras marcadas como estimación son aproximadas y no
        reemplazan la factura oficial del comercializador. El informe no incluye datos que identifiquen a la persona.
      </p>
    </section>
  );
}
