import { useId, useRef, useState } from 'react';
import { useTamano } from '../../hooks/useTamano';
import { formatoNumero } from '../../domain/utilidades';
import { configurarVista, COLORES } from './vistas';

const MARGEN = { izq: 52, der: 14, arr: 22, aba: 30 };
const DER_CON_ROTULO = 96; // espacio para nombrar las líneas de referencia

function pasoRedondo(x) {
  const p = 10 ** Math.floor(Math.log10(x || 1));
  const r = x / p;
  return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p;
}

export function GraficoHistorial({ analisis, vista, etiquetas, bajo = false }) {
  const ref = useRef(null);
  const rayas = `rayas${useId()}`;
  const [senalado, setSenalado] = useState(null);
  const { ancho, alto } = useTamano(ref);
  const { valores, refs, barras, desdeCero, fuera, noReales, unidad } = configurarVista(analisis, vista);

  const angosto = ancho < 520;
  const M = { ...MARGEN, der: angosto ? MARGEN.der : DER_CON_ROTULO };
  const x = (i) => M.izq + ((i + 0.5) * (ancho - M.izq - M.der)) / 12;
  const punto = valores.find((v) => v.indice === senalado);

  let svg = null;
  if (ancho > 0 && alto > 0) {
    const pw = ancho - M.izq - M.der;
    const ph = alto - M.arr - M.aba;

    const todos = [...valores.map((v) => v.valor), ...refs.map((r) => r.valor)];
    let lo = Math.min(...todos);
    let hi = Math.max(...todos);
    const margen = (hi - lo) * 0.1 || Math.abs(hi) * 0.1 || 1;
    lo = desdeCero ? 0 : lo - margen;
    hi += margen;

    const y = (v) => M.arr + ph - ((v - lo) / (hi - lo)) * ph;

    const paso = pasoRedondo((hi - lo) / 4);
    const ticks = [];
    for (let t = Math.ceil(lo / paso) * paso; t <= hi; t += paso) ticks.push(t);

    const anchoBarra = (pw / 12) * 0.6;

    svg = (
      <svg width={ancho} height={alto} role="img" aria-label={`Gráfico de ${vista} del consumo en ${unidad}`}>
        <defs>
          <pattern id={rayas} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--superficie)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke={COLORES.serie} strokeWidth="3" />
          </pattern>
        </defs>
        <text x={0} y={12} className="eje-unidad">{unidad}</text>
        {ticks.map((t) => (
          <g key={t}>
            <line className="rejilla" x1={M.izq} x2={ancho - M.der} y1={y(t)} y2={y(t)} />
            <text x={M.izq - 6} y={y(t) + 4} textAnchor="end">{formatoNumero(t)}</text>
          </g>
        ))}

        {etiquetas.map((e, i) =>
          angosto && i % 2 === 0 && i !== 11 ? null : (
            <text key={i} x={x(i)} y={alto - 8} textAnchor="middle">{e}</text>
          ))}

        {barras && valores.map((p) => (
          <rect key={p.indice} x={x(p.indice) - anchoBarra / 2} y={y(p.valor)}
            width={anchoBarra} height={y(0) - y(p.valor)} rx="3"
            fill={noReales.has(p.indice) ? `url(#${rayas})` : p.indice === 11 ? COLORES.serie : COLORES.pasado}
            stroke={noReales.has(p.indice) ? COLORES.serie : 'none'} />
        ))}

        {refs.map((r) => (
          <g key={r.nombre}>
            <line x1={M.izq} x2={ancho - M.der} y1={y(r.valor)} y2={y(r.valor)}
              stroke={r.color} strokeWidth="1.5" strokeDasharray={r.guion} />
            {!angosto && (
              <text x={ancho - M.der + 8} y={y(r.valor) - 2} className="rotulo">
                {r.corto}
                <tspan x={ancho - M.der + 8} dy="14">{formatoNumero(r.valor)}</tspan>
              </text>
            )}
          </g>
        ))}

        {!barras && (
          <polyline fill="none" stroke={COLORES.serie} strokeWidth="2.5"
            points={valores.map((p) => `${x(p.indice)},${y(p.valor)}`).join(' ')} />
        )}
        {!barras && valores.map((p) => {
          const color = fuera.has(p.indice) ? COLORES.limite : COLORES.serie;
          const hueco = noReales.has(p.indice);
          return (
            <circle key={p.indice} cx={x(p.indice)} cy={y(p.valor)}
              r={fuera.has(p.indice) ? 6 : 4.5}
              fill={hueco ? 'var(--superficie)' : color} stroke={color} strokeWidth={hueco ? 2.5 : 0} />
          );
        })}

        {/* Zonas sensibles: más anchas que la marca, una por periodo */}
        {valores.map((p) => (
          <rect key={p.indice} x={x(p.indice) - pw / 24} y={M.arr} width={pw / 12} height={ph} fill="transparent"
            onPointerEnter={() => setSenalado(p.indice)} onPointerLeave={() => setSenalado(null)} />
        ))}
      </svg>
    );
  }

  return (
    <figure className="grafico">
      <div className={`figura ${bajo ? 'figura-baja' : ''}`} ref={ref}>
        {svg}
        {punto && (
          <div className="globo" style={{ left: Math.min(Math.max(x(punto.indice), 70), ancho - 70) }}>
            <b>{formatoNumero(punto.valor)} {unidad}</b>
            <span>{etiquetas[punto.indice]}{noReales.has(punto.indice) && ', lectura no real'}</span>
          </div>
        )}
      </div>
      <figcaption className="fuente">
        Datos de tus facturas en {unidad}, de {etiquetas[0]} a {etiquetas[11]}.
      </figcaption>
    </figure>
  );
}
