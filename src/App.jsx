import { BarraLateral } from './components/layout/BarraLateral';
import { BarraSuperior } from './components/layout/BarraSuperior';
import { BarraMovil } from './components/layout/BarraMovil';
import { AccionesInforme } from './components/layout/AccionesInforme';
import { Pasos } from './components/layout/Pasos';
import { Pie } from './components/layout/Pie';
import { SECCIONES, IDS, seccionesCompletas } from './components/layout/secciones';
import { PortadaInforme } from './components/informe/PortadaInforme';
import { InformeDetalle, InformeCierre } from './components/informe/InformeDetalle';
import { PanelResumen } from './components/resumen/PanelResumen';
import { SeccionGuia } from './components/guia/SeccionGuia';
import { FormRecibo } from './components/recibo/FormRecibo';
import { EscalaEnergetica } from './components/recibo/EscalaEnergetica';
import { DesgloseFactura } from './components/recibo/DesgloseFactura';
import { DetalleRecibo } from './components/recibo/DetalleRecibo';
import { Comprobaciones } from './components/recibo/Comprobaciones';
import { FrenteAnterior } from './components/recibo/FrenteAnterior';
import { ParametrosTarifarios } from './components/recibo/ParametrosTarifarios';
import { Icono } from './components/ui/Icono';
import { LimitesRecibo } from './components/ui/Limites';
import { VistaGlosario } from './components/glosario/VistaGlosario';
import { SeccionIndicadores } from './components/indicadores/SeccionIndicadores';
import { SeccionHistorial } from './components/historial/SeccionHistorial';
import { SeccionInventario } from './components/inventario/SeccionInventario';
import { SeccionMedidas } from './components/medidas/SeccionMedidas';
import { SeccionSolar } from './components/solar/SeccionSolar';
import { SeccionMadurez } from './components/madurez/SeccionMadurez';
import { useResultados } from './hooks/useResultados';
import { useHogar } from './hooks/useHogar';
import { useNavegacion } from './hooks/useNavegacion';
import { useExportarPdf } from './hooks/useExportarPdf';
import { generarResumen } from './domain/resumen';

function App() {
  const { estado } = useHogar();
  const r = useResultados();
  const resumen = generarResumen({ recibo: estado.recibo, ...r });
  const completas = seccionesCompletas(r);
  const { activa, ir } = useNavegacion(IDS);
  const { preparando, exportar } = useExportarPdf();

  const acciones = <AccionesInforme resumen={resumen} onExportar={exportar} preparando={preparando} />;

  const vistas = {
    resumen: <PanelResumen r={r} completas={completas} onIr={ir} />,
    guia: <SeccionGuia etiquetas={r.etiquetas} onIr={ir} />,
    recibo: (
      <section className="seccion">
        <h1>Tu recibo</h1>
        <p className="entradilla">Ingresa los datos tal como aparecen en tu factura; los resultados se actualizan al instante.</p>
        <button type="button" className="secundario ir-guia" onClick={() => ir('guia')}>
          <Icono nombre="guia" tamano={18} /> Ver dónde está cada valor
        </button>
        <div className="dos-columnas">
          <div>
            <FormRecibo />
            <DetalleRecibo />
            <ParametrosTarifarios />
          </div>
          <div>
            <DesgloseFactura factura={r.factura} comparacion={r.comparacionRecibo} />
            <FrenteAnterior datos={r.frenteAnterior} />
            <Comprobaciones comprobaciones={r.comprobaciones} hallazgos={r.hallazgos} />
            <EscalaEnergetica clasificacion={r.clasificacion} />
          </div>
        </div>
        <LimitesRecibo />
      </section>
    ),
    indicadores: <SeccionIndicadores indicadores={r.indicadores} />,
    glosario: <VistaGlosario />,
    historial: <SeccionHistorial analisis={r.historial} analisisKwh={r.historialKwh} etiquetas={r.etiquetas} diasRecibo={r.dias} variaciones={r.variaciones} />,
    equipos: <SeccionInventario analisis={r.inventario} />,
    medidas: <SeccionMedidas medidas={r.medidas} acciones={r.acciones} />,
    solar: <SeccionSolar solar={r.solar} ahorro={r.medidas.resumen.ahorro} />,
    gestion: <SeccionMadurez madurez={r.madurez} />,
  };

  return (
    <div className={`app ${preparando ? 'preparando' : ''}`}>
      <a className="saltar" href="#contenido" onClick={(e) => { e.preventDefault(); document.getElementById('contenido').focus(); }}>
        Saltar al contenido
      </a>
      <BarraLateral activa={activa} onIr={ir} completas={completas} />

      <div className="principal">
        <BarraSuperior activa={activa} onIr={ir} recibo={estado.recibo} acciones={acciones} />
        <main className="contenido" id="contenido" tabIndex={-1}>
          <PortadaInforme resumen={resumen} />
          <InformeDetalle recibo={estado.recibo} r={r} />
          {SECCIONES.map((s) => (
            // Todas las vistas quedan montadas (conservan su estado);
            // solo se muestra la activa, o todas al exportar el informe (menos la guía).
            <article key={s.id} id={`vista-${s.id}`} className="vista"
              hidden={s.id === 'guia' ? preparando || s.id !== activa : !preparando && s.id !== activa}>
              {vistas[s.id]}
            </article>
          ))}
          <InformeCierre />
          <Pasos activa={activa} onIr={ir} />
          <Pie />
        </main>
      </div>

      <BarraMovil activa={activa} onIr={ir} completas={completas} />

      {preparando && (
        <div className="cortina" role="status">
          <span className="girando" aria-hidden="true" />
          <b>Generando tu informe…</b>
          <small>En el diálogo de impresión elige «Guardar como PDF».</small>
        </div>
      )}
    </div>
  );
}

export default App;
