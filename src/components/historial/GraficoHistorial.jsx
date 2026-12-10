import { useRef } from 'react';
import { useTamano } from '../../hooks/useTamano';
import { formatoNumero } from '../../domain/utilidades';
import { configurarVista, COLORES } from './vistas';

const M = { izq: 52, der: 14, arr: 22, aba: 30 }; // márgenes del gráfico

function pasoRedondo(x) {
  const p = 10 ** Math.floor(Math.log10(x || 1));
  const r = x / p;
  return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p;
}

export function GraficoHistorial({ analisis, vista, etiquetas }) {
  const ref = useRef(null);
  const { ancho, alto } = useTamano(ref);
  const { valores, refs, barras, desdeCero, fuera, noReales, unidad } = configurarVista(analisis, vista);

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

    const x = (i) => M.izq + ((i + 0.5) * pw) / 12;
    const y = (v) => M.arr + ph - ((v - lo) / (hi - lo)) * ph;

    const paso = pasoRedondo((hi - lo) / 4);
    const ticks = [];
    for (let t = Math.ceil(lo / paso) * paso; t <= hi; t += paso) ticks.push(t);

    const anchoBarra = (pw / 12) * 0.6;
    const angosto = ancho < 520;

    svg = (
      <svg width={ancho} height={alto} role="img" aria-label={`Gráfico de ${vista} del consumo en ${unidad}`}>
        <defs>
          <pattern id="rayas-no-real" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--superficie)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke={COLORES.serie} strokeWidth="3" />
          </pattern>
        </defs>
        <text x={M.izq - 6} y={12} textAnchor="end" className="eje-unidad">{unidad}</text>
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
            width={anchoBarra} height={y(0) - y(p.valor)} rx="2"
            fill={noReales.has(p.indice) ? 'url(#rayas-no-real)' : COLORES.serie}
            stroke={noReales.has(p.indice) ? COLORES.serie : 'none'}
            opacity={p.indice === 11 || noReales.has(p.indice) ? 1 : 0.45} />
        ))}

        {refs.map((r) => (
          <line key={r.nombre} x1={M.izq} x2={ancho - M.der} y1={y(r.valor)} y2={y(r.valor)}
            stroke={r.color} strokeWidth="2" strokeDasharray={r.guion} />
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
      </svg>
    );
  }

  return (
    <figure className="grafico">
      <div className="figura" ref={ref}>{svg}</div>
      <figcaption className="fuente">
        Fuente: datos de tus facturas · Unidad: {unidad} · Periodos: {etiquetas[0]} a {etiquetas[11]}
      </figcaption>
    </figure>
  );
}
