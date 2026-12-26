import { useRef } from 'react';
import { useTamano } from '../../hooks/useTamano';
import { impreso } from '../../domain/reciboEjemplo';
import { Icono } from '../ui/Icono';
import { Frente, Reverso } from './HojaRecibo';
import { ANCHO, ALTO, ZONAS } from './zonas';

const ENTERA = [0, 0, ANCHO, ALTO];
const limitar = (n, min, max) => Math.min(max, Math.max(min, n));

// Lleva la cámara a una zona: la centra, la acerca y deja la hoja un poco inclinada para que se vea el relieve
function camara({ ancho, alto }, zona, giro) {
  if (!ancho || !alto) return 'scale3d(0, 0, 0)';
  const [x, y, w, h] = zona ?? ENTERA;
  const escala = zona
    ? Math.min((ancho * (ancho < 500 ? 0.93 : 0.86)) / w, (alto * 0.6) / h, 1.7)
    : Math.min((ancho * 0.8) / w, (alto * 0.88) / h);
  const enReverso = Math.abs(giro / 180) % 2 === 1;
  const cx = x + w / 2;
  // Cerca de un borde se centra un poco más adentro, para no mostrar media mesa vacía
  const margen = Math.min((alto / escala) * 0.36, ALTO / 2);
  const cy = zona ? limitar(y + h / 2, margen, ALTO - margen) : ALTO / 2;
  // El reverso está girado sobre el centro de la hoja: su izquierda es la derecha del frente
  const px = enReverso ? ANCHO - cx : cx;
  return `scale3d(${escala}, ${escala}, ${escala}) rotateX(${zona ? 20 : 16}deg) rotateY(${giro - (zona ? 9 : 15)}deg) translate(${-px}px, ${-cy}px)`;
}

// La hoja sobre la mesa. Se inclina con el puntero, se arrastra para girarla y cada zona se puede tocar.
export function Mesa3D({ paso, giro, cara, marcados, campoActivo, onElegir, onVoltear, onCompleto }) {
  const marco = useRef(null);
  const hoja = useRef(null);
  const arrastre = useRef(null);
  const tamano = useTamano(marco);
  const zona = paso ? ZONAS[paso.id] : null;

  const v = (campo, texto) => (
    <span className={campo === campoActivo ? 'dato marcado buscado' : marcados.includes(campo) ? 'dato marcado' : 'dato'}>
      {texto ?? impreso(campo)}
    </span>
  );

  const inclinar = (x, y) => {
    hoja.current?.style.setProperty('--ix', `${y}deg`);
    hoja.current?.style.setProperty('--iy', `${x}deg`);
  };

  const alMover = (e) => {
    const a = arrastre.current;
    if (a) {
      const dx = e.clientX - a.x;
      if (!a.movido && Math.abs(dx) < 8) return;
      if (!a.movido) {
        a.movido = true;
        marco.current.setPointerCapture(e.pointerId);
        hoja.current.classList.add('en-mano');
      }
      a.angulo = limitar((dx / marco.current.clientWidth) * 260, -180, 180);
      inclinar(a.angulo, limitar((a.y - e.clientY) / 12, -14, 14));
    } else if (e.pointerType === 'mouse') {
      const r = marco.current.getBoundingClientRect();
      inclinar(((e.clientX - r.left) / r.width - 0.5) * 9, (0.5 - (e.clientY - r.top) / r.height) * 7);
    }
  };

  const soltar = () => {
    const a = arrastre.current;
    arrastre.current = null;
    if (!a?.movido) return;
    hoja.current.classList.remove('en-mano');
    inclinar(0, 0);
    if (Math.abs(a.angulo) > 80) onVoltear(Math.sign(a.angulo));
  };

  const papel = { v, activa: paso?.id, onElegir };

  return (
    <div className="mesa">
      <div className="mesa-marco" ref={marco} aria-hidden="true"
        onPointerDown={(e) => { if (e.button === 0) arrastre.current = { x: e.clientX, y: e.clientY, angulo: 0 }; }}
        onPointerMove={alMover} onPointerUp={soltar} onPointerCancel={soltar}
        onPointerLeave={() => { if (!arrastre.current) inclinar(0, 0); else if (!arrastre.current.movido) arrastre.current = null; }}>
        <div className="hoja-inclinar" ref={hoja}>
          <div className={`hoja ${paso ? 'con-zona' : ''}`} style={{ width: ANCHO, height: ALTO, transform: camara(tamano, zona, giro) }}>
            <div className={`cara cara-frente ${cara === 'frente' ? 'visible' : ''}`}>
              <Frente {...papel} />
              <span className="muestra">EJEMPLO</span>
            </div>
            <div className={`cara cara-reverso ${cara === 'reverso' ? 'visible' : ''}`}>
              <Reverso {...papel} />
              <span className="muestra">EJEMPLO</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mesa-controles">
        <button type="button" onClick={() => onVoltear(1)}><Icono nombre="voltear" tamano={18} /> Ver {cara === 'frente' ? 'el reverso' : 'el frente'}</button>
        {paso && <button type="button" onClick={onCompleto}><Icono nombre="completo" tamano={18} /> Hoja completa</button>}
      </div>
    </div>
  );
}
