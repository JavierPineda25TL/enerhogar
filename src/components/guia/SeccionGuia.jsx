import { useEffect, useRef, useState } from 'react';
import { useHogar } from '../../hooks/useHogar';
import { CampoGuia, CamposHistorial } from './CampoGuia';
import { Mesa3D } from './Mesa3D';
import { HISTORIAL_EJEMPLO } from '../../domain/reciboEjemplo';
import { BASICOS, OPCIONALES, PASOS } from './pasos';

const BARRAS = HISTORIAL_EJEMPLO.map((_, i) => `hist-${i}`);
const caraDe = (giro) => (Math.abs(giro / 180) % 2 === 1 ? 'reverso' : 'frente');

function ListaPasos({ titulo, nota, pasos, recibo, onElegir }) {
  return (
    <>
      <h3>{titulo}</h3>
      <p className="ayuda">{nota}</p>
      <ol className="guia-lista" start={PASOS.indexOf(pasos[0]) + 1}>
        {pasos.map((p) => {
          const llenos = p.campos.filter((c) => c !== 'cs' && recibo[c] !== '').length;
          return (
            <li key={p.id}>
              <button type="button" onClick={() => onElegir(p.id)}>
                <span className="guia-numero">{PASOS.indexOf(p) + 1}</span>
                <span>{p.titulo}</span>
                <small>{llenos > 0 ? `${llenos} ${llenos === 1 ? 'escrito' : 'escritos'}` : p.cara === 'frente' ? 'Frente' : 'Reverso'}</small>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

// Enseña dónde está cada valor en un recibo de ejemplo y deja escribir el propio al lado
export function SeccionGuia({ etiquetas, onIr }) {
  const { estado } = useHogar();
  const [indice, setIndice] = useState(null); // null: hoja completa
  const [giro, setGiro] = useState(0);        // múltiplos de 180: par es el frente, impar el reverso
  const [campoActivo, setCampoActivo] = useState(null);
  const panel = useRef(null);
  const titulo = useRef(null);
  const montada = useRef(false);

  const paso = indice === null ? null : PASOS[indice];
  const ultimoBasico = indice === BASICOS.length - 1;

  const irA = (i) => {
    setIndice(i);
    setCampoActivo(null);
    if (i !== null && PASOS[i].cara !== caraDe(giro)) setGiro(giro + 180);
  };
  const elegir = (id) => irA(PASOS.findIndex((p) => p.id === id));
  const voltear = (sentido) => {
    setIndice(null);
    setCampoActivo(null);
    setGiro(giro + 180 * sentido);
  };

  // Al cambiar de paso, el foco pasa al título para que el lector de pantalla lo anuncie
  useEffect(() => {
    if (!montada.current) { montada.current = true; return; }
    titulo.current?.focus({ preventScroll: true });
    const arriba = panel.current?.getBoundingClientRect().top ?? 0;
    if (arriba < 0) panel.current.scrollIntoView({ block: 'start' });
  }, [indice]);

  return (
    <section className="seccion">
      <h1>Encuentra cada valor en tu recibo</h1>
      <p className="entradilla">
        Toca una parte de la hoja y se levanta. Al lado escribes el valor de tu recibo, que queda guardado en «Mi recibo».
      </p>

      <div className="guia" ref={panel}>
        <Mesa3D paso={paso} giro={giro} cara={caraDe(giro)} marcados={paso ? [...paso.campos, ...(paso.historial ? BARRAS : [])] : []} campoActivo={campoActivo}
          onElegir={elegir} onVoltear={voltear} onCompleto={() => irA(null)} />

        <div className="panel guia-panel">
          {paso ? (
            <>
              <p className="guia-avance">
                <span>Paso {indice + 1} de {PASOS.length}{paso.nivel === 'opcional' && ', opcional'}</span>
                <button type="button" className="enlace" onClick={() => irA(null)}>Ver todos</button>
              </p>
              <h2 ref={titulo} tabIndex={-1}>{paso.titulo}</h2>
              <p>{paso.texto}</p>
              <div className="grid-campos" key={paso.id}
                onFocus={(e) => setCampoActivo(e.target.id?.replace('guia-', '') ?? null)}>
                {paso.historial && <CamposHistorial etiquetas={etiquetas} />}
                {paso.campos.map((c) => <CampoGuia key={c} campo={c} />)}
              </div>
              {ultimoBasico && <p className="nivel bueno">Con esto ya tienes lo básico. Los pasos que siguen son opcionales.</p>}
              <div className="guia-botones">
                <button type="button" className="secundario" onClick={() => irA(indice === 0 ? null : indice - 1)}>Atrás</button>
                {ultimoBasico && <button type="button" className="secundario" onClick={() => irA(indice + 1)}>Seguir con los opcionales</button>}
                {ultimoBasico || indice === PASOS.length - 1
                  ? <button type="button" className="primario" onClick={() => onIr('recibo')}>Ver mi recibo</button>
                  : <button type="button" className="primario" onClick={() => irA(indice + 1)}>Siguiente</button>}
              </div>
            </>
          ) : (
            <>
              <h2 ref={titulo} tabIndex={-1}>Ten tu recibo a la mano</h2>
              <p>
                Esta hoja es un ejemplo: el consumo, las fechas y los pagos son inventados. Las franjas rayadas tapan los datos personales: la app no los pide.
              </p>
              <button type="button" className="primario guia-empezar" onClick={() => irA(0)}>Empezar por el paso 1</button>
              <ListaPasos titulo="Lo básico" nota="Con estos pasos la app ya puede leer tu factura."
                pasos={BASICOS} recibo={estado.recibo} onElegir={elegir} />
              <ListaPasos titulo="Opcional" nota="Para comprobar que las sumas de tu recibo cuadren."
                pasos={OPCIONALES} recibo={estado.recibo} onElegir={elegir} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
