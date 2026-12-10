import { NIVELES_COMPETENCIA } from '../../domain/constantes';
import { formatoNumero as f } from '../../domain/utilidades';

export function NivelCompetencia({ madurez }) {
  if (!madurez) {
    return <p className="ayuda">Responde al menos una dimensión para conocer el nivel de gestión de tu hogar.</p>;
  }

  return (
    <div className="competencia">
      <div className="niveles">
        {NIVELES_COMPETENCIA.map((nombre, i) => (
          <div key={nombre} className={i === madurez.nivel ? 'activo' : ''}>{nombre}</div>
        ))}
      </div>
      <p>
        <strong>{madurez.nombreNivel}</strong>: puntaje promedio de {f(madurez.promedio)} sobre 4
        {!madurez.completo && ` (con ${madurez.contestadas} de 6 dimensiones respondidas)`}.
      </p>
      <p>{madurez.recomendacion}</p>
      {madurez.mejora && (
        <p className="nivel medio">
          Empieza por <strong>{madurez.mejora.dimension}</strong>: pasa de «{madurez.mejora.actual}» a «{madurez.mejora.siguiente}».
        </p>
      )}
    </div>
  );
}