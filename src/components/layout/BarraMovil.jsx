import { useEffect, useRef, useState } from 'react';
import { Icono } from '../ui/Icono';
import { EnlaceSeccion } from './BarraLateral';
import { PRINCIPALES, SECCIONES } from './secciones';

const RESTO = SECCIONES.filter((s) => !s.corta);

// Navegación inferior del móvil: cuatro secciones a la mano y el resto en «Más»
export function BarraMovil({ activa, onIr, completas }) {
  const [abierto, setAbierto] = useState(false);
  const barra = useRef(null);
  const boton = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const tecla = (e) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    const fuera = (e) => { if (!barra.current?.contains(e.target)) setAbierto(false); };
    document.addEventListener('keydown', tecla);
    document.addEventListener('pointerdown', fuera);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('pointerdown', fuera);
    };
  }, [abierto]);

  const ir = (id) => { setAbierto(false); onIr(id); };

  return (
    <nav className="barra-movil" aria-label="Secciones" ref={barra}>
      {abierto && (
        <ul className="menu menu-mas" id="menu-mas">
          {RESTO.map((s) => (
            <li key={s.id}><EnlaceSeccion s={s} activa={activa} onIr={ir} completas={completas} /></li>
          ))}
        </ul>
      )}
      <div className="barra-movil-botones">
        {PRINCIPALES.map((s) => (
          <a key={s.id} href={`#${s.id}`} className={s.id === activa ? 'activo' : undefined}
            aria-current={s.id === activa ? 'page' : undefined}
            onClick={(e) => { e.preventDefault(); ir(s.id); }}>
            <Icono nombre={s.icono} tamano={22} />{s.corta}
          </a>
        ))}
        <button type="button" ref={boton} aria-expanded={abierto} aria-controls="menu-mas"
          className={RESTO.some((s) => s.id === activa) ? 'activo' : undefined}
          onClick={() => setAbierto((v) => !v)}>
          <Icono nombre="menu" tamano={22} />Más
        </button>
      </div>
    </nav>
  );
}
