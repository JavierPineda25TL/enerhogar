import { useState } from 'react';
import { SECCIONES } from '../layout/secciones';

// Solo se ve al imprimir / exportar a PDF
export function PortadaInforme({ resumen }) {
  const [fecha] = useState(() =>
    new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }));
  const lineas = resumen.split('\n').slice(1);

  return (
    <section className="portada" aria-hidden="true">
      <div className="portada-marca">
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="44" height="44" />
      </div>
      <p>Informe informativo del consumo de energía del hogar</p>
      <h1>EnerHogar</h1>
      <p className="portada-fecha">Generado el {fecha}</p>

      {lineas.length > 0 && (
        <div className="portada-resumen">
          <h3>Resumen ejecutivo</h3>
          <ul>{lineas.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}

      <div className="portada-contenido">
        <h3>Contenido</h3>
        <ol>
          <li><b>Datos del periodo y de la factura</b> — periodo, días, lectura, total, energía y otros conceptos</li>
          {SECCIONES.map((s) => <li key={s.id}><b>{s.etiqueta}</b> — {s.descripcion}</li>)}
          <li><b>Alcance, advertencias y marco normativo</b></li>
        </ol>
      </div>
    </section>
  );
}
