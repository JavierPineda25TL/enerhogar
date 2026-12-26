import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { crearEscena } from './escena';

// Une la escena 3D con React: cada efecto le pasa solo lo que cambió
export default function Escenario({ modelo, celdas, ocupadas, lugar, dia, instante, reproduciendo, onAgregar, onQuitar, onMover, onHora }) {
  const marco = useRef(null);
  const escena = useRef(null);
  const [falla, setFalla] = useState(false);

  const agregar = useEffectEvent((id) => onAgregar(id));
  const quitar = useEffectEvent((id) => onQuitar(id));
  const mover = useEffectEvent((de, a) => onMover(de, a));

  const ponerHora = useEffectEvent((h) => onHora(h));

  useEffect(() => {
    try {
      escena.current = crearEscena(marco.current, {
        alTocarCubierta: (id) => agregar(id), alTocarPanel: (id) => quitar(id), alMoverPanel: (de, a) => mover(de, a),
        alMoverSol: (h) => ponerHora(h),
      });
    } catch {
      setFalla(true); // navegador sin WebGL
    }
    return () => { escena.current?.destruir(); escena.current = null; };
  }, []);

  useEffect(() => { escena.current?.ponerCasa({ modelo, celdas, ocupadas }); }, [modelo, celdas, ocupadas]);
  useEffect(() => { escena.current?.ponerLugar(lugar); }, [lugar, modelo]);
  useEffect(() => { escena.current?.ponerDia({ dia, lugar }); }, [dia, lugar, modelo]);
  useEffect(() => { escena.current?.ponerInstante(instante); }, [instante]);

  // Los rayos solo se mueven mientras corre el día
  useEffect(() => {
    if (!reproduciendo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let previo = performance.now();
    let id = requestAnimationFrame(function paso(t) {
      escena.current?.avanzarRayos((t - previo) * 0.00012);
      previo = t;
      id = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(id);
  }, [reproduciendo]);

  return (
    <div className="escena" ref={marco} role="img"
      aria-label="Casa en 3D con el recorrido del sol. Los mismos datos están en la tabla de superficies.">
      {falla
        ? <p className="escena-aviso">Tu navegador no puede mostrar la vista en 3D. Los cálculos de abajo siguen funcionando.</p>
        : (
          <div className="escena-vistas">
            <button type="button" className="secundario" onClick={() => escena.current?.encuadrar()}>Vista general</button>
            <button type="button" className="secundario" onClick={() => escena.current?.encuadrar('arriba')}>Desde arriba</button>
          </div>
        )}
    </div>
  );
}
