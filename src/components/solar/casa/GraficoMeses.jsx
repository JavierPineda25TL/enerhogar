import { useRef, useState } from 'react';
import { useTamano } from '../../../hooks/useTamano';
import { MESES, MESES_LARGOS } from '../../../domain/constantes';
import { formatoNumero } from '../../../domain/utilidades';

const M = { izq: 44, der: 6, arr: 30, aba: 28 };

function tope(max) {
  const p = 10 ** Math.floor(Math.log10(max || 1));
  return [1, 2, 4, 5, 10].map((k) => k * p).find((k) => k >= max);
}

// Energía de los paneles mes a mes frente a lo que se quiere cubrir
export function GraficoMeses({ kwh, meta, mes, onMes }) {
  const ref = useRef(null);
  const [senalado, setSenalado] = useState(null);
  const { ancho, alto } = useTamano(ref);
  const pw = ancho - M.izq - M.der;
  const ph = alto - M.arr - M.aba;
  const hi = tope(Math.max(...kwh, meta ?? 0) * 1.05);
  const x = (i) => M.izq + ((i + 0.5) * pw) / 12;
  const y = (v) => M.arr + ph - (v / hi) * ph;
  const barra = Math.min(24, (pw / 12) * 0.62);

  return (
    <figure className="grafico">
      <div className="figura figura-meses" ref={ref}>
        {ancho > 0 && (
          <svg width={ancho} height={alto} role="img" aria-label="Energía estimada de los paneles en cada mes, en kWh. Los valores están en la tabla.">
            <text x={0} y={12} className="eje-unidad">kWh al mes</text>
            {[0, hi / 2, hi].map((t) => (
              <g key={t}>
                <line className={t === 0 ? 'eje' : 'rejilla'} x1={M.izq} x2={ancho - M.der} y1={y(t)} y2={y(t)} />
                <text x={M.izq - 10} y={y(t) + 4} textAnchor="end">{formatoNumero(t)}</text>
              </g>
            ))}
            {kwh.map((v, i) => (
              <g key={i}>
                <path d={`M${x(i) - barra / 2} ${y(0)}V${y(v) + 4}q0 -4 4 -4h${barra - 8}q4 0 4 4V${y(0)}Z`}
                  fill={i === mes ? 'var(--verde)' : 'var(--petroleo-claro)'} opacity={senalado === null || senalado === i ? 1 : 0.6} />
                {(ancho > 460 || i % 2 === 0) && (
                  <text x={x(i)} y={alto - 7} textAnchor="middle" className={i === mes ? 'mes-fuerte' : undefined}>{MESES[i]}</text>
                )}
              </g>
            ))}
            {meta > 0 && (
              <>
                <line x1={M.izq} x2={ancho - M.der} y1={y(meta)} y2={y(meta)} stroke="var(--suave)" strokeWidth="1.5" strokeDasharray="6 4" />
                <text className="rotulo" x={ancho - M.der} y={12} textAnchor="end">Línea punteada: por cubrir, {formatoNumero(meta)}</text>
              </>
            )}
            {kwh.map((_, i) => (
              <rect key={i} x={x(i) - pw / 24} y={M.arr} width={pw / 12} height={ph + M.aba} fill="transparent" style={{ cursor: 'pointer' }}
                onPointerEnter={() => setSenalado(i)} onPointerLeave={() => setSenalado(null)} onClick={() => onMes(i)} />
            ))}
          </svg>
        )}
        {senalado !== null && (
          <div className="globo-riel">
            <div className="globo" style={{ transform: `translateX(${Math.min(Math.max(x(senalado), 92), ancho - 92)}px) translateX(-50%)` }}>
              <span>{MESES_LARGOS[senalado]}</span>
              <b>{formatoNumero(kwh[senalado])} kWh</b>
            </div>
          </div>
        )}
      </div>
      <details className="tabla-meses">
        <summary>Ver los valores en tabla</summary>
        <table className="desglose">
          <tbody>{kwh.map((v, i) => <tr key={i}><td>{MESES_LARGOS[i]}</td><td className="valor">{formatoNumero(v)} kWh</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
