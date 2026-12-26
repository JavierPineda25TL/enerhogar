import { useEffect, useMemo, useRef, useState } from 'react';
import { aUbicacion, buscarDireccion, direccionLegible, frenteHaciaCalle, leerVia } from '../../../domain/mapa';
import { rumbo } from '../../../domain/cubierta';
import { useTamano } from '../../../hooks/useTamano';

const leer = async (archivo) => {
  const r = await fetch(`${import.meta.env.BASE_URL}mapa/${archivo}.json`);
  if (!r.ok) throw new Error(`No se pudo leer ${archivo}`);
  return r.json();
};
const ESCALA = { min: 0.04, max: 6 }; // píxeles por metro
const limitar = (e) => Math.min(ESCALA.max, Math.max(ESCALA.min, e));

function dibujar(lienzo, { ancho, alto }, vias, vista, punto, propuesta) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  lienzo.width = ancho * dpr;
  lienzo.height = alto * dpr;
  const c = lienzo.getContext('2d');
  c.scale(dpr, dpr);
  c.fillStyle = '#eef2f2';
  c.fillRect(0, 0, ancho, alto);
  const { x, y, e } = vista;
  const px = ([a, b]) => [ancho / 2 + (a - x) * e, alto / 2 - (b - y) * e];
  const [mx, my] = [ancho / 2 / e + 50, alto / 2 / e + 50];
  const visibles = vias.filter(({ caja: k }) => k[0] < x + mx && k[2] > x - mx && k[1] < y + my && k[3] > y - my);

  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const principal of [false, true]) {
    const trazo = new Path2D();
    for (const v of visibles) {
      if (v.principal === principal) v.puntos.forEach((p, i) => trazo[i ? 'lineTo' : 'moveTo'](...px(p)));
    }
    const grosor = Math.max(principal ? 2.2 : 0.8, (principal ? 11 : 7) * e);
    c.strokeStyle = principal ? '#a9bfc5' : '#cbd6d8';
    c.lineWidth = grosor + (e > 0.4 ? 1.5 : 0);
    c.stroke(trazo);
    if (e > 0.4) { c.strokeStyle = '#fff'; c.lineWidth = grosor; c.stroke(trazo); }
  }

  // Nombres sobre la calle, sin repetir uno muy cerca de otro
  c.font = '500 12px Geist, system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const puestos = [];
  for (const v of e > 0.18 ? visibles.toSorted((a, b) => b.principal - a.principal) : []) {
    if (!v.nombre || (e < 0.7 && !v.principal)) continue;
    const i = Math.floor((v.puntos.length - 1) / 2);
    const [a, b] = [px(v.puntos[i]), px(v.puntos[i + 1])];
    const [cx, cy] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (puestos.some((q) => Math.hypot(q.cx - cx, q.cy - cy) < (q.nombre === v.nombre ? 220 : 58))) continue;
    puestos.push({ cx, cy, nombre: v.nombre });
    let giro = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (Math.abs(giro) > Math.PI / 2) giro += Math.PI;
    c.save();
    c.translate(cx, cy);
    c.rotate(giro);
    c.lineWidth = 4;
    c.strokeStyle = '#fff';
    c.strokeText(v.nombre, 0, 0);
    c.fillStyle = '#53666d';
    c.fillText(v.nombre, 0, 0);
    c.restore();
  }

  if (punto) {
    const [a, b] = px(punto);
    if (propuesta) { // flecha de la fachada
      const g = (propuesta.azimut * Math.PI) / 180;
      c.strokeStyle = '#0a7345';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(a + Math.sin(g) * 34, b - Math.cos(g) * 34);
      c.stroke();
    }
    c.fillStyle = '#0f8f57';
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(a, b, 10, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
}

export function MapaUbicacion({ onElegir, onCerrar }) {
  const dialogo = useRef(null);
  const marco = useRef(null);
  const lienzo = useRef(null);
  const dedos = useRef(new Map());
  const arrastre = useRef(false);
  const tamano = useTamano(marco);
  const [mapa, setMapa] = useState(null);
  const [calles, setCalles] = useState(null);
  const [error, setError] = useState(false);
  const [vista, setVista] = useState({ x: 0, y: 0, e: 0.12 });
  const [texto, setTexto] = useState('');
  const [punto, setPunto] = useState(null);
  const [calle, setCalle] = useState(null); // de la dirección buscada

  useEffect(() => {
    dialogo.current.showModal();
    leer('calles').then((d) => setMapa({ origen: d.origen, vias: d.vias.map(leerVia(d.nombres)) })).catch(() => setError(true));
    leer('direcciones').then((d) => setCalles(d.calles)).catch(() => setError(true));
  }, []);

  const propuesta = useMemo(() => (punto && mapa ? frenteHaciaCalle(punto, mapa.vias, calle) : null), [punto, mapa, calle]);
  const resultados = useMemo(() => (calles ? buscarDireccion(calles, texto) : []), [calles, texto]);

  useEffect(() => {
    if (mapa && tamano.ancho > 0) dibujar(lienzo.current, tamano, mapa.vias, vista, punto, propuesta);
  }, [mapa, tamano, vista, punto, propuesta]);

  // Acerca o aleja dejando quieto el lugar que está bajo el puntero
  const acercar = (factor, [cx, cy] = [tamano.ancho / 2, tamano.alto / 2]) => setVista((v) => {
    const e = limitar(v.e * factor);
    const k = 1 / v.e - 1 / e;
    return { e, x: v.x + (cx - tamano.ancho / 2) * k, y: v.y - (cy - tamano.alto / 2) * k };
  });
  const acercarRef = useRef(acercar);
  useEffect(() => { acercarRef.current = acercar; });
  useEffect(() => { // React registra la rueda como pasiva y no deja frenar el desplazamiento
    const el = lienzo.current;
    const rueda = (e) => { e.preventDefault(); acercarRef.current(Math.exp(-e.deltaY * 0.0015), [e.offsetX, e.offsetY]); };
    el.addEventListener('wheel', rueda, { passive: false });
    return () => el.removeEventListener('wheel', rueda);
  }, []);

  const enLienzo = (e) => { const r = lienzo.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const bajar = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (dedos.current.size === 0) arrastre.current = false;
    dedos.current.set(e.pointerId, enLienzo(e));
    if (dedos.current.size > 1) arrastre.current = true;
  };
  const mover = (e) => {
    const antes = dedos.current.get(e.pointerId);
    if (!antes) return;
    const ahora = enLienzo(e);
    const otro = [...dedos.current].find(([id]) => id !== e.pointerId)?.[1];
    if (!otro && !arrastre.current && Math.hypot(ahora[0] - antes[0], ahora[1] - antes[1]) < 5) return;
    arrastre.current = true;
    dedos.current.set(e.pointerId, ahora);
    if (otro) {
      const d = (p) => Math.hypot(p[0] - otro[0], p[1] - otro[1]);
      acercar(d(ahora) / Math.max(1, d(antes)), otro);
    } else setVista((v) => ({ ...v, x: v.x - (ahora[0] - antes[0]) / v.e, y: v.y + (ahora[1] - antes[1]) / v.e }));
  };
  const subir = (e) => {
    const estaba = dedos.current.delete(e.pointerId);
    if (!estaba || arrastre.current || e.type === 'pointercancel') return;
    const [a, b] = enLienzo(e);
    setCalle(null);
    setPunto([vista.x + (a - tamano.ancho / 2) / vista.e, vista.y - (b - tamano.alto / 2) / vista.e]);
  };
  const teclas = (e) => {
    const paso = 60 / vista.e;
    const d = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] }[e.key];
    if (d) { e.preventDefault(); setVista((v) => ({ ...v, x: v.x + d[0], y: v.y + d[1] })); }
    if (e.key === '+') acercar(1.4);
    if (e.key === '-') acercar(1 / 1.4);
    if (e.key === 'Enter') { e.preventDefault(); setCalle(null); setPunto([vista.x, vista.y]); }
  };
  const irA = (r) => {
    setTexto(direccionLegible(r));
    setCalle(r.calle);
    setPunto(r.punto);
    setVista({ x: r.punto[0], y: r.punto[1], e: 2 });
  };
  const elegida = resultados.length > 0 && direccionLegible(resultados[0]) === texto;

  return (
    <dialog ref={dialogo} className="dialogo mapa-dialogo" aria-labelledby="mapa-titulo" onClose={onCerrar}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <h2 id="mapa-titulo">¿Dónde queda la casa?</h2>
      <p className="ayuda">Busca la dirección o toca el mapa. Lo que escribas no sale de tu navegador, y solo se guarda la zona aproximada.</p>
      <label className="sr-only" htmlFor="mapa-direccion">Dirección en Valledupar</label>
      <input id="mapa-direccion" type="search" autoComplete="off" placeholder="Calle 16 # 9-30" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && resultados[0]) { e.preventDefault(); irA(resultados[0]); } }} />
      {!elegida && resultados.length > 0 && (
        <ul className="mapa-resultados">
          {resultados.map((r) => (
            <li key={`${r.calle}|${r.placa}`}><button type="button" onClick={() => irA(r)}>{direccionLegible(r)}</button></li>
          ))}
        </ul>
      )}
      {calles && !elegida && texto.length > 7 && resultados.length === 0 && (
        <p className="ayuda" role="status">No está en el mapa. Prueba solo con la calle o toca el lugar.</p>
      )}
      <div className="mapa-marco" ref={marco}>
        <canvas ref={lienzo} tabIndex={0} role="application"
          aria-label="Mapa de calles de Valledupar. Flechas para mover, más y menos para acercar, Entrar para marcar el centro."
          onPointerDown={bajar} onPointerMove={mover} onPointerUp={subir} onPointerCancel={subir} onKeyDown={teclas} />
        {!mapa && <p className="escena-aviso" role="status">{error ? 'No se pudo cargar el mapa. Revisa tu conexión.' : 'Cargando el mapa…'}</p>}
        <div className="mapa-zoom">
          <button type="button" className="secundario" aria-label="Acercar" onClick={() => acercar(1.6)}>+</button>
          <button type="button" className="secundario" aria-label="Alejar" onClick={() => acercar(1 / 1.6)}>−</button>
        </div>
        <small className="mapa-fuente">© colaboradores de OpenStreetMap, Overture Maps y DANE</small>
      </div>
      <p className="mapa-estado" role="status">
        {!punto ? 'Todavía no has marcado un lugar.'
          : propuesta ? `La fachada miraría al ${rumbo(propuesta.azimut)}, hacia ${propuesta.calle ?? 'la calle más cercana'}. Puedes girarla después.`
            : 'No hay una calle cerca: gira la fachada tú mismo después.'}
      </p>
      <div className="dialogo-acciones">
        <button type="button" className="secundario" onClick={() => dialogo.current.close()}>Cancelar</button>
        <button type="button" className="primario" disabled={!punto || !mapa}
          onClick={() => onElegir({ ubicacion: aUbicacion(punto, mapa.origen), ...(propuesta && { frente: String(propuesta.azimut) }) })}>
          Usar este lugar
        </button>
      </div>
    </dialog>
  );
}
