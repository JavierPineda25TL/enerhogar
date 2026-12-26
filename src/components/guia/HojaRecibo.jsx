import { HISTORIAL_EJEMPLO, impreso } from '../../domain/reciboEjemplo';
import { ZONAS } from './zonas';

const caja = ([left, top, width, height]) => ({ left, top, width, height });

// Franja donde el recibo real lleva un dato personal
const Tapado = ({ ancho = 90 }) => <i className="tapado" style={{ width: ancho }} />;

// Un bloque que se puede levantar de la hoja. Las cuatro paredes le dan grosor.
function Zona({ id, activa, onElegir, tono = '', children }) {
  return (
    <div className={`zona ${tono} ${activa === id ? 'levantada' : ''}`} style={caja(ZONAS[id])} onClick={() => onElegir(id)}>
      <i className="pared pared-arriba" /><i className="pared pared-abajo" />
      <i className="pared pared-izquierda" /><i className="pared pared-derecha" />
      <div className="zona-papel">{children}</div>
    </div>
  );
}

const Fijo = ({ en, tono = '', children }) => <div className={`fijo ${tono}`} style={caja(en)}>{children}</div>;

function Barra({ kwh, x, actual }) {
  const alto = Number(kwh) * 0.36;
  const y = 92 - alto;
  return (
    <g transform={`translate(${x} 0)`} stroke="#59636a" strokeWidth=".8" fill={actual ? '#8b9196' : '#e6eaec'}>
      <path d={`M0 ${y}h25V92H0Z`} />
      <path d={`M0 ${y}l6-6h25l-6 6Z`} fill={actual ? '#a5abaf' : '#f8fafa'} />
      <path d={`M25 ${y}l6-6V86l-6 6Z`} fill={actual ? '#6c7277' : '#cdd4d7'} />
    </g>
  );
}

const CIRCULOS = [
  ['valorEnergia', 'Energía', 'verde'], ['valorAseo', 'Aseo', 'verde'], ['valorAlumbrado', 'Imp. Alumbrado Público', 'azul'],
  ['valorSeguridad', 'Tasa Seguridad y Convivencia', 'azul'], ['totalPagar', 'Total a pagar', 'azul'],
];

export function Frente({ v, activa, onElegir }) {
  const zona = { activa, onElegir };
  return (
    <>
      <Fijo en={[16, 12, 516, 200]} tono="oscuro" />
      <Fijo en={[24, 16, 500, 50]} tono="cabeza">
        <b>Tu empresa de energía</b>
        <span className="caja-blanca">Operador de red, teléfono y dirección de la empresa</span>
      </Fijo>
      <Fijo en={[24, 68, 500, 24]} tono="banda salmon">Datos del Usuario y/o Suscriptor</Fijo>
      <Fijo en={[24, 92, 500, 116]} tono="blanco dos">
        <div>Titular de Pago<Tapado ancho={190} />Usuario o suscriptor<Tapado ancho={190} /></div>
        <div>Dirección de suministro<Tapado ancho={150} />Dirección de Envío<Tapado ancho={150} /></div>
      </Fijo>
      <Zona id="estrato" {...zona}>
        Estrato/Clasificación<br /><b>{v('tipoUsuario', 'Resid.')} {v('estrato', 'Estrato 2')}</b>
      </Zona>

      <Fijo en={[536, 12, 264, 200]} tono="oscuro" />
      <Fijo en={[544, 18, 248, 28]} tono="banda lima entre"><b>NIC:</b><Tapado ancho={120} /></Fijo>
      <Fijo en={[544, 48, 240, 50]} tono="blanco cifras">
        <p><b>Total a pagar:</b><b className="grande">$ {impreso('totalPagar')}</b></p>
        <p><b>Total mes:</b><b className="grande">$ {impreso('totalPagar')}</b></p>
      </Fijo>
      <Zona id="pago" tono="cifras" {...zona}>
        <p>Fecha de pago oportuno:<b>{v('fechaPago')}</b></p>
        <p>Suspensión a partir de:<b>{v('fechaSuspension')}</b></p>
        <p>No. Facturas vencidas:<b>{impreso('facturasVencidas')}</b></p>
        <p>Saldo anterior:<b>$ {v('saldoAnterior')}</b></p>
        <p>Fecha emisión:<b>{v('fechaEmision')}</b></p>
      </Zona>

      <Fijo en={[24, 220, 500, 24]} tono="titulo"><b>Resumen facturación mes</b></Fijo>
      <Zona id="periodo" tono="entre" {...zona}>
        <span>Periodo facturado</span><b>{v('fechaInicio')} - {v('fechaFin')}</b>
      </Zona>
      <Zona id="valores" tono="circulos" {...zona}>
        {CIRCULOS.map(([campo, nombre, tono], i) => (
          <div key={campo}>
            {i > 0 && <em>{i === 4 ? '=' : '+'}</em>}
            <span className={`circulo ${tono}`}>{nombre}</span>
            <b>$ {v(campo)}</b>
          </div>
        ))}
      </Zona>
      <Fijo en={[24, 416, 500, 24]} tono="banda azul centro">Página web de tu empresa de energía</Fijo>
      <Zona id="historial" tono="barras" {...zona}>
        <p className="banda verde entre"><span>Consumo de los últimos 6 meses (kWh)</span><span>Periodo actual</span></p>
        <svg viewBox="0 0 292 96" width="292" height="96">
          {HISTORIAL_EJEMPLO.map((kwh, i) => <Barra key={i} kwh={kwh} x={8 + i * 39} />)}
          <path d="M245 6v90" stroke="#26333a" />
          <Barra kwh={impreso('kwh')} x={253} actual />
        </svg>
        <p className="numeros-barras">
          {HISTORIAL_EJEMPLO.map((kwh, i) => <b key={i}>{v(`hist-${i}`, kwh)}</b>)}<b>{impreso('kwh')}</b>
        </p>
        <p className="promedio"><b>Promedio Consumo Diario (kWh): {v('promedioDiario')}</b></p>
      </Zona>
      <Fijo en={[324, 448, 200, 168]} tono="recuadro">
        <p className="banda verde">Información regulatoria</p>
        <p className="menuda">Avisos de la empresa sobre resoluciones y calidad del servicio. No hay valores para copiar.</p>
      </Fijo>
      <Fijo en={[536, 220, 264, 396]} tono="nota">
        Aquí el recibo explica qué pasa si no pagas a tiempo y cómo presentar un recurso.
      </Fijo>
      <Fijo en={[24, 628, 776, 230]} tono="publicidad">
        <b>Aquí va la publicidad de la empresa.</b>
        <span>No hay valores para copiar.</span>
      </Fijo>
      <Fijo en={[24, 872, 240, 24]} tono="banda azul">Documento equivalente electrónico</Fijo>
      <Fijo en={[24, 904, 240, 128]} tono="documento">
        <i className="tapado cuadro" />
        <div>N. factura<Tapado />Fecha y hora<Tapado />Documento<Tapado /></div>
      </Fijo>
      <Fijo en={[280, 872, 248, 24]} tono="banda azul entre"><b>NIC</b><Tapado ancho={120} /></Fijo>
      <Fijo en={[280, 904, 248, 128]} tono="menuda">Texto legal y firma de la empresa.</Fijo>
      <Fijo en={[600, 872, 200, 62]} tono="recuadro cifras">
        <p className="banda azul centro">Total por pagar</p>
        <p><b className="grande">$ {impreso('totalPagar')}</b></p>
      </Fijo>
      <Fijo en={[540, 950, 260, 70]}><i className="tapado codigo" /></Fijo>
    </>
  );
}

const Fila = ({ nombre, children }) => <p><span>{nombre}</span><b>{children}</b></p>;

export function Reverso({ v, activa, onElegir }) {
  const zona = { activa, onElegir };
  return (
    <>
      <Zona id="cuenta" {...zona}>
        <p className="banda verde">Estado de cuenta</p>
        <div className="cuadricula cuenta">
          <span>No. Facturas Vencidas: <b>{v('facturasVencidas')}</b> Monto: <b>$ {v('montoVencido')}</b></span>
          <span>Fecha Último Pago: <b>{v('fechaUltimoPago')}</b> Monto: <b>$ {v('ultimoPago')}</b></span>
          <span>No. Financiaciones pendientes: <b>{v('financiaciones')}</b> Monto: <b>$ {v('saldoFinanciado')}</b></span>
          <span>Tasa por mora vigente: <b>{v('tasaMora', '0,50 %')}</b></span>
          <span className="doble">Monto en reclamo <b>$ {v('montoReclamo', '\u2003\u2003')}</b></span>
        </div>
      </Zona>
      <Zona id="calidad" {...zona}>
        <p className="banda verde">Calidad de Servicio</p>
        <div className="cuadricula calidad">
          <span>CIRCUITO: <Tapado ancho={48} /></span><span>CÓDIGO: <Tapado ancho={50} /></span><span className="doble">GRUPO CALIDAD: <b>{v('grupoCalidad')}</b></span>
          <span>DIUG.: <b>{v('diug')}</b></span><span>FIUG.: <b>{v('fiug')}</b></span><span>DIU.: <b>{v('diu')}</b></span><span>FIU.: <b>{v('fiu')}</b></span>
        </div>
      </Zona>
      <Zona id="lectura" {...zona}>
        <p className="banda verde">Datos de lectura</p>
        <p className="entre linea-fechas">
          <span>Lectura Anterior: <b>{impreso('fechaInicio')}</b></span><span>Lectura Actual: <b>{impreso('fechaFin')}</b></span><span>Días Facturados: <b>{v('dias')}</b></span>
        </p>
        <div className="cuadricula lecturas">
          <span>Medidor<Tapado ancho={60} /></span><span>Lectura Actual<b>{v('lecturaActual')}</b></span><span>Lectura Anterior<b>{v('lecturaAnterior')}</b></span>
          <span>Factor Múltiplo<b>{v('factorMultiplo')}</b></span><span>Consumo kWh<b>{v('kwh')}</b></span>
        </div>
        <p className="novedad">Novedad en Lectura: {v('tipoLectura', '-0-')}</p>
      </Zona>
      <Zona id="cu" tono="cifras" {...zona}>
        <p className="banda verde">Costo unitario $/kWh</p>
        {[['G', 'cuG'], ['T', 'cuT'], ['PR', 'cuPR'], ['R', 'cuR'], ['D', 'cuD'], ['C', 'cuC']].map(([n, c]) => <Fila key={c} nombre={`${n}:`}>{v(c)}</Fila>)}
        <p className="suma"><span>CU:</span><b>{v('cu')}</b></p>
      </Zona>
      <Zona id="consumo" {...zona}>
        <p className="banda verde">Datos de consumo</p>
        <div className="cuadricula consumo">
          <span /><span>Tarifa en $/kWh</span><span>Consumo kWh</span><span>Valor en $</span>
          <span>Consumo</span><b>1.012,72</b><b>173</b><b>175.200,56</b>
          <span /><b>1.012,72</b><b>25</b><b>25.318,00</b>
          <span>Subsidio</span><b>495,56</b><b>{v('cs', '173')}</b><b>{v('subsidioRecibo')}</b>
        </div>
        <p className="banda verde entre al-fondo"><span>Total</span><b>114.787</b></p>
      </Zona>
      <Zona id="conceptos" tono="cifras a-la-derecha" {...zona}>
        <p className="banda verde entre"><span>Detalle de conceptos facturados</span><span>Valor ($)</span></p>
        <Fila nombre="Consumo">200.518,56</Fila>
        <Fila nombre="Subsidio">{impreso('subsidioRecibo')}</Fila>
        <Fila nombre="Aproximación a decenas">{v('ajusteEnergia')}</Fila>
        <Fila nombre="Interés por Mora">{v('moraEnergia')}</Fila>
        <Fila nombre="Cuota Acuerdo Energía">{v('cuotaAcuerdo')}</Fila>
        <Fila nombre="Aproximación a decenas">{v('ajusteAcuerdo')}</Fila>
      </Zona>
      <Fijo en={[24, 812, 500, 26]} tono="banda verde entre"><span>Subtotal Energía</span><b>$ {impreso('valorEnergia')}</b></Fijo>

      <Fijo en={[536, 20, 256, 26]} tono="banda verde entre"><b>NIC:</b><Tapado ancho={110} /></Fijo>
      <Fijo en={[536, 49, 256, 26]} tono="banda verde entre"><b>Total a Pagar:</b><b>$ {impreso('totalPagar')}</b></Fijo>
      <Fijo en={[536, 78, 256, 26]} tono="banda verde entre"><b>Total Mes:</b><b>$ {impreso('totalPagar')}</b></Fijo>
      <Fijo en={[536, 106, 256, 20]} tono="entre"><span>Fecha de pago oportuno:</span><b>{impreso('fechaPago')}</b></Fijo>
      <Fijo en={[536, 130, 256, 26]} tono="banda verde centro grande">Otras Entidades</Fijo>
      <Zona id="tarifaAseo" {...zona}>
        <b>FACTURACIÓN SERVICIO DE ASEO</b><br />Empresa de aseo de tu ciudad<br />
        Frecuencia Barridos Por Semana: <b>{v('aseoBarridos')}</b><br />
        Frecuencia de Recolección Por Semana: <b>{v('aseoRecolecciones')}</b><br />
        Estrato: <b>2</b><br />
        Tarifa Media: <b>{v('aseoTarifaMedia')}</b> &nbsp; <b>{v('aseoVolumen', '0,00 M3')}</b><br />
        Subsidio: <b>{v('aseoSubsidio')}</b>
        <div className="desglose-aseo">
          <div className="cifras">
            <b>DESGLOSE</b>
            {[['CRT', 'aseoCRT'], ['TTE', 'aseoTTE'], ['CB', 'aseoCB'], ['CDT', 'aseoCDT'], ['CCS', 'aseoCCS'], ['DCS', 'aseoDCS'], ['OTROS', 'aseoOtros']]
              .map(([n, c]) => <Fila key={c} nombre={`${n}:`}>{v(c)}</Fila>)}
            <p className="suma"><span>TOTAL:</span><b>{v('aseoDesglose')}</b></p>
          </div>
          <div className="cifras">
            <b>PRODUCCIÓN</b>
            {['aseoTon1', 'aseoTon2', 'aseoTon3'].map((c, i) => <Fila key={c} nombre={`MES ${i + 1}`}>{v(c)}</Fila>)}
            <b>FACTURACIÓN</b>
            {['aseoMes1', 'aseoMes2', 'aseoMes3'].map((c, i) => <Fila key={c} nombre={`MES ${i + 1}`}>{v(c)}</Fila>)}
          </div>
        </div>
      </Zona>
      <Zona id="aseo" tono="cifras" {...zona}>
        <Fila nombre="Interés por Mora">{v('aseoMora')}</Fila>
        <Fila nombre="Redondeo Facturaciones Ante">{v('aseoRedondeo')}</Fila>
        <Fila nombre="Aproximación a decenas">{v('aseoAproximacion')}</Fila>
        <Fila nombre="N.C. Aseo Nueva Concesión">{v('aseoCredito')}</Fila>
        <Fila nombre="N.D. Aseo Nueva Concesión">{v('aseoDebito')}</Fila>
        <Fila nombre="Costo Fijo Aseo">{v('aseoFijo')}</Fila>
        <Fila nombre="Costo Variable Aseo">{v('aseoVariable')}</Fila>
        <p className="suma"><span>Valor Total Aseo</span><b>{impreso('valorAseo')}</b></p>
      </Zona>
      <Zona id="alumbrado" tono="cifras" {...zona}>
        <Fila nombre="Impuesto Alumbrado Público">{v('alumbradoImpuesto')}</Fila>
        <Fila nombre="Interés por Mora">{v('alumbradoMora')}</Fila>
        <Fila nombre="Redondeo Facturaciones Ante">{v('alumbradoRedondeo')}</Fila>
        <Fila nombre="Aproximación a decenas">{v('alumbradoAproximacion')}</Fila>
        <p className="suma"><span>Valor Total Alumbrado</span><b>{impreso('valorAlumbrado')}</b></p>
      </Zona>
      <Fijo en={[536, 812, 256, 26]} tono="banda verde entre"><span>Subtotal otras entidades</span><b>$ 71.210</b></Fijo>

      <Fijo en={[24, 852, 380, 180]} tono="recuadro">
        <p className="banda verde">Tips de eficiencia energética y seguridad</p>
        <p className="menuda">Consejos para ahorrar energía y usarla con seguridad.</p>
      </Fijo>
      <Fijo en={[412, 852, 380, 180]} tono="recuadro">
        <p className="banda verde">Puntos de pago</p>
        <p className="menuda">Bancos, corresponsales y páginas donde puedes pagar.</p>
      </Fijo>
    </>
  );
}
