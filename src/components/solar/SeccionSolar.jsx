import { FormSolar } from './FormSolar';
import { ResultadoSolar } from './ResultadoSolar';

export function SeccionSolar({ solar }) {
  return (
    <section className="seccion">
      <h1>¿Y si lo cubres con energía solar?</h1>
      <p className="entradilla">
        Primero eficiencia, después generación: el sistema se calcula con el consumo que queda después de las medidas marcadas.
      </p>
      <div className="dos-columnas">
        <FormSolar />
        <ResultadoSolar solar={solar} />
      </div>
      <p className="ayuda nota-normativa">
        En Colombia, la Ley 1715 de 2014 y la Ley 2099 de 2021 promueven las fuentes no convencionales de energía y el
        autoconsumo. La conexión de un sistema a la red se tramita con el operador de red y debe diseñarla e instalarla
        personal certificado.
      </p>
    </section>
  );
}