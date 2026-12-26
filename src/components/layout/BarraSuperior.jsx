import { leerFecha } from '../../domain/periodos';
import { Icono } from '../ui/Icono';
import { NIVELES, SECCIONES } from './secciones';

const fecha = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

// Dónde estás, qué periodo miras y qué puedes hacer con el resultado
export function BarraSuperior({ activa, onIr, recibo, acciones }) {
  const seccion = SECCIONES.find((s) => s.id === activa);
  const nivel = NIVELES.find((n) => n.id === seccion.nivel);
  const inicio = leerFecha(recibo.fechaInicio);
  const fin = leerFecha(recibo.fechaFin);

  return (
    <header className="superior">
      <a className="marca" href="#resumen" onClick={(e) => { e.preventDefault(); onIr('resumen'); }}>
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="32" height="32" />
        <b>EnerHogar</b>
      </a>
      <p className="ubicacion"><span>{nivel.titulo}</span>{seccion.etiqueta}</p>
      {inicio && fin && fin >= inicio && (
        <p className="periodo-activo">
          <Icono nombre="calendario" tamano={16} />
          <span className="sr-only">Periodo facturado: </span>
          {fecha.formatRange(inicio, fin)}
        </p>
      )}
      {acciones}
    </header>
  );
}
