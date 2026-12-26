import { useContador } from '../../hooks/useContador';
import { useHogar } from '../../hooks/useHogar';
import { aNumero, formatoNumero, formatoPesos } from '../../domain/utilidades';
import { PRIVACIDAD } from '../../domain/limites';
import { BarraPago } from '../recibo/BarraPago';
import { CampoNumero } from '../ui/Campos';
import { Icono } from '../ui/Icono';
import { OrigenDato } from '../ui/OrigenDato';

const CAMPOS = [
  { campo: 'kwh', etiqueta: 'Consumo del periodo', unidad: 'kWh' },
  { campo: 'dias', etiqueta: 'Días facturados', unidad: 'días' },
  { campo: 'valorEnergia', etiqueta: 'Valor de la energía', unidad: '$' },
  { campo: 'totalPagar', etiqueta: 'Total a pagar', unidad: '$' },
];

function Titular({ kwh, dias }) {
  const porDia = kwh !== null && dias > 0;
  const animado = useContador(porDia ? kwh / dias : kwh);
  if (kwh === null) return <h1>Copia cuatro datos de tu recibo y mira qué significan</h1>;
  return porDia
    ? <h1>Consumes <span className="cifra">{formatoNumero(animado)} kWh</span> al día</h1>
    : <h1>Consumiste <span className="cifra">{formatoNumero(animado)} kWh</span></h1>;
}

function Variacion({ comparacion: c }) {
  const v = c ? (c.variacionKwhDia ?? c.variacionKwh) : null;
  if (v === null) return null;
  const medida = c.variacionKwhDia !== null ? 'tu consumo por día' : 'tu consumo total';
  const texto = formatoNumero(Math.abs(v));
  return (
    <p>
      Frente al {c.mesesSinDatos > 0 ? 'último periodo con datos' : 'periodo anterior'}, {medida} {texto === '0' ? 'no cambió' : <>{v > 0 ? 'subió' : 'bajó'} <b>{texto} %</b></>}.
      {c.aviso && ` ${c.aviso}`}
    </p>
  );
}

function Pago({ r }) {
  const c = r.comparacionRecibo;
  if (c.totalPagar !== null && c.energiaRecibo !== null) {
    return c.otrosConceptos < 0
      ? <p>El valor de la energía es mayor que el total a pagar. Revisa los dos valores: puede haber un saldo a favor o un ajuste.</p>
      : <BarraPago comparacion={c} />;
  }
  return (
    <>
      {r.factura.resultado && (
        <p>
          Con tu tarifa y tu estrato, la energía costaría cerca de <b>{formatoPesos(r.factura.resultado.total)}</b>.{' '}
          <OrigenDato tipo="estimacion" />
        </p>
      )}
      <p>
        Escribe {c.totalPagar === null && c.energiaRecibo === null
          ? 'el valor de la energía y el total a pagar'
          : c.totalPagar === null ? 'el total a pagar' : 'el valor de la energía'}{' '}
        para ver qué parte de tu factura son otros cobros.
      </p>
    </>
  );
}

// Lo que significa el recibo y, al lado, los datos editables de donde sale
export function LecturaRecibo({ r, pendiente, onIr }) {
  const { estado, dispatch } = useHogar();
  const { recibo } = estado;
  const kwh = aNumero(recibo.kwh);
  const diasAuto = recibo.dias === '' && r.dias !== null ? String(r.dias) : '';

  return (
    <section className="lectura" aria-label="Lectura de tu recibo">
      <div className="lectura-texto">
        <Titular kwh={kwh} dias={r.dias} />
        {kwh === null && r.comparacionRecibo.totalPagar === null ? (
          <>
            <p>
              El consumo y los días dicen cuánta energía gastas cada día. Los dos valores en pesos muestran
              qué parte de lo que pagas es energía y qué parte son aseo, alumbrado y otros cobros.
            </p>
            <p className="lectura-privacidad">{PRIVACIDAD}</p>
            <p>
              <button type="button" className="secundario" onClick={() => onIr('guia')}>
                <Icono nombre="guia" tamano={18} /> Ver dónde está cada valor
              </button>
            </p>
          </>
        ) : (
          <>
            <Pago r={r} />
            <Variacion comparacion={r.historial.comparacion} />
          </>
        )}
      </div>

      <div className="ficha">
        <p className="ficha-titulo">Tu recibo de energía</p>
        {CAMPOS.map(({ campo, etiqueta, unidad }) => (
          <CampoNumero key={campo} id={`lectura-${campo}`} etiqueta={etiqueta} unidad={unidad}
            valor={recibo[campo]} placeholder={campo === 'dias' ? diasAuto : undefined}
            onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo, valor })} />
        ))}
        <button type="button" className="ficha-accion" onClick={() => onIr(pendiente?.id ?? 'recibo')}>
          <span>{!pendiente ? 'Ver el recibo completo' : pendiente.id === 'recibo' ? 'Completar los demás datos' : `Continuar con ${pendiente.etiqueta.toLowerCase()}`}</span>
          <Icono nombre="derecha" tamano={18} />
        </button>
      </div>
    </section>
  );
}
