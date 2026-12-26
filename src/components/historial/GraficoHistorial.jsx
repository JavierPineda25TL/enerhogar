import { useId, useRef, useState } from 'react';
import { useTamano } from '../../hooks/useTamano';
import { formatoNumero } from '../../domain/utilidades';
import { configurarVista, COLORES } from './vistas';

const MARGEN = { izq: 36, der: 8, arr: 30, aba: 30 };
const DER_CON_ROTULO = 96; // espacio para nombrar las líneas de referencia

function pasoRedondo(x) {
  const p = 10 ** Math.floor(Math.log10(x || 1));
  const r = x / p;
  return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p;
}

function textoReferencia(pct) {
  const texto = formatoNumero(Math.abs(pct));
  if (texto === '0') return 'Igual a tu referencia';
  return `${texto} % ${pct > 0 ? 'sobre' : 'bajo'} tu referencia`;
}

export function GraficoHistorial({ analisis, vista, etiquetas, bajo = false }) {
  const ref = useRef(null);
  const rayas = `rayas${useId()}`;
  const [senalado, setSenalado] = useState(null);
  const { ancho, alto } = useTamano(ref);
  const { valores, refs, barras, desdeCero, banda, fuera, noReales, unidad } = configurarVista(analisis, vista);

  const angosto = ancho < 520;
  const M = { ...MARGEN, der: angosto ? MARGEN.der : DER_CON_ROTULO };
  const x = (i) => M.izq + ((i + 0.5) * (ancho - M.izq - M.der)) / 12;
  const punto = valores.find((v) => v.indice === senalado);

  // Con el gráfico enfocado, las flechas recorren los periodos
  const alPulsar = (e) => {
    if (e.key === 'Escape') { setSenalado(null); return; }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const pos = valores.findIndex((v) => v.indice === senalado);
    const paso = e.key === 'ArrowRight' ? 1 : -1;
    const siguiente = pos === -1 ? valores.length - 1 : Math.min(valores.length - 1, Math.max(0, pos + paso));
    setSenalado(valores[siguiente].indice);
  };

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
    for (let t = Math.ceil(lo / paso) * paso; t <= hi; t += paso) ticks.push(t || 0); // evita el «−0»

    const anchoBarra = (pw / 12) * 0.6;

    svg = (
      <svg width={ancho} height={alto} role="img" aria-label={`Gráfico de ${vista} del consumo en ${unidad}`}>
        <defs>
          <pattern id={rayas} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--superficie)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke={COLORES.serie} strokeWidth="2.5" />
          </pattern>
        </defs>
        <text x={0} y={12} className="eje-unidad">{unidad}</text>
        {banda && (
          <rect className="banda" x={M.izq} width={pw} y={y(banda.hasta)} height={y(banda.desde) - y(banda.hasta)} />
        )}
        {ticks.map((t) => (
          <g key={t}>
            <line className={t === 0 ? 'eje' : 'rejilla'} x1={M.izq} x2={ancho - M.der} y1={y(t)} y2={y(t)} />
            <text x={M.izq - 10} y={y(t) + 4} textAnchor="end">{formatoNumero(t)}</text>
          </g>
        ))}

        {etiquetas.map((e, i) =>
          angosto && i % 2 === 0 && i !== 11 ? null : (
            <text key={i} x={x(i)} y={alto - 8} textAnchor="middle" className={i === senalado || i === 11 ? 'mes-fuerte' : undefined}>{e}</text>
          ))}

        {punto && (
          <rect className="columna" x={x(punto.indice) - pw / 24} y={M.arr} width={pw / 12} height={ph} rx="6" />
        )}

        {barras && valores.map((p) => (
          <rect key={p.indice} className="barra" x={x(p.indice) - anchoBarra / 2} y={y(p.valor)}
            width={anchoBarra} height={y(0) - y(p.valor)} rx="4"
            fill={noReales.has(p.indice) ? `url(#${rayas})` : p.indice === 11 ? COLORES.actual : COLORES.serie}
            stroke={noReales.has(p.indice) ? COLORES.serie : 'none'} />
        ))}

        {refs.map((r) => (
          <g key={r.nombre}>
            <line x1={M.izq} x2={ancho - M.der} y1={y(r.valor)} y2={y(r.valor)}
              stroke={r.color} strokeWidth="1.25" strokeDasharray={r.guion} />
            {!angosto && (
              <text x={ancho - M.der + 8} y={y(r.valor) - 2} className="rotulo">
                {r.corto}
                <tspan x={ancho - M.der + 8} dy="14">{formatoNumero(r.valor)}</tspan>
              </text>
            )}
          </g>
        ))}

        {!barras && (
          <polyline className="linea" fill="none" stroke={COLORES.serie} strokeWidth="2" strokeLinejoin="round"
            points={valores.map((p) => `${x(p.indice)},${y(p.valor)}`).join(' ')} />
        )}
        {!barras && valores.map((p) => {
          const color = fuera.has(p.indice) ? COLORES.limite : p.indice === 11 ? COLORES.actual : COLORES.serie;
          const hueco = noReales.has(p.indice);
          return (
            <circle key={p.indice} cx={x(p.indice)} cy={y(p.valor)}
              r={fuera.has(p.indice) || p.indice === senalado ? 6 : 4.5}
              fill={hueco ? 'var(--superficie)' : color} stroke={hueco ? color : 'var(--superficie)'} strokeWidth="2" />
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
      <div className={`figura ${bajo ? 'figura-baja' : ''}`} ref={ref} tabIndex={0} role="group"
        aria-label="Gráfico del consumo. Usa las flechas izquierda y derecha para leer cada periodo."
        onKeyDown={alPulsar} onBlur={() => setSenalado(null)}>
        {svg}
        <div className="globo-riel" aria-live="polite">
          {punto && (
            <div className="globo" style={{ transform: `translateX(${Math.min(Math.max(x(punto.indice), 92), ancho - 92)}px) translateX(-50%)` }}>
              <span>{etiquetas[punto.indice]}{noReales.has(punto.indice) && ', lectura no real'}</span>
              <b>{formatoNumero(punto.valor)} {unidad}</b>
              {vista === 'tendencia' && analisis.lineaBase > 0 && (
                <span>{textoReferencia((punto.valor / analisis.lineaBase - 1) * 100)}</span>
              )}
            </div>
          )}
        </div>
      </div>
      <figcaption className="fuente">
        Datos de tus facturas en {unidad}, de {etiquetas[0]} a {etiquetas[11]}.
      </figcaption>
    </figure>
  );
}
