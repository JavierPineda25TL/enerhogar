import { Icono } from '../ui/Icono';
import { SECCIONES, NIVELES, progreso } from './secciones';

export function EnlaceSeccion({ s, activa, onIr, completas }) {
  const lista = completas[s.id];
  return (
    <a href={`#${s.id}`}
      className={s.id === activa ? 'activo' : undefined}
      aria-current={s.id === activa ? 'page' : undefined}
      onClick={(e) => { e.preventDefault(); onIr(s.id); }}>
      <Icono nombre={s.icono} />
      <span className="menu-texto">{s.etiqueta}</span>
      {lista && (
        <span className="menu-listo">
          <Icono nombre="check" tamano={14} /><span className="sr-only">Con resultados</span>
        </span>
      )}
    </a>
  );
}

export function BarraLateral({ activa, onIr, completas }) {
  const { basico } = progreso(completas);

  return (
    <aside className="lateral">
      <a className="marca" href="#resumen" onClick={(e) => { e.preventDefault(); onIr('resumen'); }}>
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="36" height="36" />
        <b>EnerHogar</b>
      </a>

      <nav aria-label="Secciones">
        {NIVELES.map((n) => (
          <div key={n.id} className="grupo-menu">
            <p className="grupo-titulo" id={`nivel-${n.id}`}>
              {n.titulo}{n.id === 'avanzado' && <span>opcional</span>}
            </p>
            <ul className="menu" aria-labelledby={`nivel-${n.id}`}>
              {SECCIONES.filter((s) => s.nivel === n.id).map((s) => (
                <li key={s.id}><EnlaceSeccion s={s} activa={activa} onIr={onIr} completas={completas} /></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="avance">
        <p>Nivel básico <b>{basico.hechas} de {basico.total}</b></p>
        <div className="avance-tramos" aria-hidden="true">
          {Array.from({ length: basico.total }, (_, i) => <i key={i} className={i < basico.hechas ? 'hecho' : undefined} />)}
        </div>
      </div>
    </aside>
  );
}
