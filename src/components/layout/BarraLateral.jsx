import { Icono } from '../ui/Icono';
import { SECCIONES, NIVELES, progreso } from './secciones';

function Enlace({ s, activa, onIr, completas }) {
  const seguida = s.id in completas;
  const lista = completas[s.id];
  return (
    <li>
      <a href={`#${s.id}`}
        className={s.id === activa ? 'activo' : undefined}
        aria-current={s.id === activa ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); onIr(s.id); }}>
        <span className="menu-icono"><Icono nombre={s.icono} /></span>
        <span className="menu-texto">
          <b>{s.etiqueta}</b>
          <small>{s.descripcion}</small>
        </span>
        {seguida && (
          <span className={`menu-estado ${lista ? 'listo' : ''}`}
            title={lista ? 'Con resultados' : 'Pendiente'}>
            {lista && <Icono nombre="check" tamano={12} />}
          </span>
        )}
      </a>
    </li>
  );
}

export function BarraLateral({ activa, onIr, completas }) {
  const { basico, avanzado } = progreso(completas);
  const pct = Math.round((basico.hechas / basico.total) * 100);

  return (
    <aside className="lateral">
      <a className="marca" href="#resumen" onClick={(e) => { e.preventDefault(); onIr('resumen'); }}>
        <img src="/logo.png" alt="" width="40" height="40" />
        <span>
          <b>EnerHogar</b>
          <small>Entiende tu factura</small>
        </span>
      </a>

      <nav aria-label="Secciones">
        {NIVELES.map((n) => (
          <div key={n.id} className={`grupo-menu grupo-${n.id}`}>
            <p className="grupo-titulo" id={`nivel-${n.id}`}>{n.titulo}</p>
            {n.id === 'avanzado' && <p className="grupo-nota">{n.nota}</p>}
            <ol className="menu" aria-labelledby={`nivel-${n.id}`}>
              {SECCIONES.filter((s) => s.nivel === n.id).map((s) => (
                <Enlace key={s.id} s={s} activa={activa} onIr={onIr} completas={completas} />
              ))}
            </ol>
          </div>
        ))}
      </nav>

      <div className="lateral-pie">
        <div className="progreso-texto">
          <span>Nivel básico</span>
          <b>{pct} %</b>
        </div>
        <div className="progreso"><span style={{ width: `${pct}%` }} /></div>
        <p className="progreso-avanzado">
          Gestión avanzada (opcional): {avanzado.hechas} de {avanzado.total}
        </p>
      </div>
    </aside>
  );
}
