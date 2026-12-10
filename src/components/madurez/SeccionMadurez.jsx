import { MatrizGestion } from './MatrizGestion';
import { NivelCompetencia } from './NivelCompetencia';

export function SeccionMadurez({ madurez }) {
  return (
    <section className="seccion">
      <h2>¿Cómo gestionas la energía en casa?</h2>
      <p className="aviso">Esta autoevaluación es voluntaria y orientativa: no es una evaluación de cumplimiento de ninguna norma.</p>
      <p className="ayuda">Elige en cada dimensión la opción que mejor describe a tu hogar hoy.</p>
      <div className="dos-columnas">
        <div className="panel"><MatrizGestion /></div>
        <div className="panel"><NivelCompetencia madurez={madurez} /></div>
      </div>
    </section>
  );
}