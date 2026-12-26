import { useRef } from 'react';
import { useTamano } from '../../../hooks/useTamano';
import { horaTexto } from '../../../domain/sol';

const M = { izq: 44, der: 10, arr: 32, aba: 26 };
const INICIO = 5;
const FIN = 19;

// Radiación sobre la superficie elegida durante el día. Señalar el gráfico mueve la hora.
export function GraficoDia({ curva, indice, nombre, hora, actual, onHora }) {
  const ref = useRef(null);
  const { ancho, alto } = useTamano(ref);
  const pw = ancho - M.izq - M.der;
  const ph = alto - M.arr - M.aba;
  const x = (h) => M.izq + ((h - INICIO) / (FIN - INICIO)) * pw;
  const y = (kw) => M.arr + ph - Math.min(1, kw) * ph;
  const horaEn = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const h = INICIO + ((e.clientX - r.left - M.izq) / pw) * (FIN - INICIO);
    onHora(Math.min(FIN, Math.max(INICIO, Math.round(h * 4) / 4)));
  };
  const linea = curva.map((p) => `${x(p.hora)},${y(p.valores[indice])}`);

  return (
    <figure className="grafico">
      <div className="figura figura-dia" ref={ref}>
        {ancho > 0 && (
          <svg width={ancho} height={alto} role="img" aria-label={`Radiación sobre ${nombre} entre las 5 de la mañana y las 7 de la noche`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); horaEn(e); }}
            onPointerMove={(e) => { if (e.buttons) horaEn(e); }}>
            <text x={0} y={12} className="eje-unidad">W/m²</text>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line className={t === 0 ? 'eje' : 'rejilla'} x1={M.izq} x2={ancho - M.der} y1={y(t)} y2={y(t)} />
                <text x={M.izq - 10} y={y(t) + 4} textAnchor="end">{t === 1 ? '1.000' : t * 1000}</text>
              </g>
            ))}
            {[6, 9, 12, 15, 18].map((h) => (
              <text key={h} x={x(h)} y={alto - 6} textAnchor="middle">{h === 12 ? '12 m.' : `${h % 12} ${h < 12 ? 'a. m.' : 'p. m.'}`}</text>
            ))}
            <polygon points={`${x(INICIO)},${y(0)} ${linea.join(' ')} ${x(FIN)},${y(0)}`} fill="var(--sol)" opacity=".14" />
            <polyline points={linea.join(' ')} fill="none" stroke="var(--sol)" strokeWidth="2" strokeLinejoin="round" />
            <line x1={x(hora)} x2={x(hora)} y1={M.arr} y2={y(0)} stroke="var(--suave)" />
            <circle cx={x(hora)} cy={y(actual)} r="5" fill="var(--sol)" stroke="var(--superficie)" strokeWidth="2" />
            <text className="mes-fuerte" x={Math.min(Math.max(x(hora), M.izq + 60), ancho - 70)} y={14} textAnchor="middle">
              {horaTexto(hora)}: {Math.round(actual * 1000)}
            </text>
          </svg>
        )}
      </div>
    </figure>
  );
}
