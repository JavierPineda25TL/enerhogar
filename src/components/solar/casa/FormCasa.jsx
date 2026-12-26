import { useState } from 'react';
import { CampoNumero, CampoSelect } from '../../ui/Campos';
import { Icono } from '../../ui/Icono';
import { CAIDAS, TECHOS, rumbo } from '../../../domain/cubierta';
import { MapaUbicacion } from './MapaUbicacion';

export function FormCasa({ casa, onCambio }) {
  const [mapa, setMapa] = useState(false);
  const frente = Number(casa.frente) || 0;
  const cambiar = (campo) => (valor) => onCambio({ [campo]: valor });
  const conCaida = casa.techo !== 'plana';

  return (
    <div className="panel">
      <h3>Tu casa</h3>
      <p className="ayuda">
        {casa.ubicacion
          ? `Ubicación aproximada: ${casa.ubicacion.map((n) => n.toFixed(2).replace('.', ',')).join('; ')}.`
          : 'Se usa el centro de Valledupar. Marca tu casa para orientar la fachada hacia su calle.'}
      </p>
      <button type="button" className="secundario casa-mapa" onClick={() => setMapa(true)}>
        <Icono nombre="mapa" tamano={18} />{casa.ubicacion ? 'Cambiar ubicación' : 'Elegir en el mapa'}
      </button>
      {mapa && (
        <MapaUbicacion onCerrar={() => setMapa(false)}
          onElegir={(cambios) => { onCambio(cambios); setMapa(false); }} />
      )}

      <div className="campo casa-frente">
        <div className="campo-etiqueta">
          <label htmlFor="casa-frente">La fachada mira al {rumbo(frente)}</label>
          <span className="ayuda">{frente}°</span>
        </div>
        <input id="casa-frente" type="range" min="0" max="355" step="5" value={frente}
          aria-valuetext={`${rumbo(frente)}, ${frente} grados`} onChange={(e) => onCambio({ frente: e.target.value })} />
      </div>

      <div className="grid-campos">
        <CampoNumero id="casa-ancho" etiqueta="Ancho" unidad="m" valor={casa.ancho} onCambio={cambiar('ancho')} />
        <CampoNumero id="casa-fondo" etiqueta="Fondo" unidad="m" valor={casa.fondo} onCambio={cambiar('fondo')} />
        <CampoSelect id="casa-techo" etiqueta="Cubierta" valor={casa.techo} opciones={TECHOS} vacio={null}
          onCambio={(techo) => onCambio({ techo, caida: 'frente' })} />
        {conCaida && (
          <CampoNumero id="casa-inclinacion" etiqueta="Inclinación" unidad="grados" valor={casa.inclinacion} onCambio={cambiar('inclinacion')} />
        )}
        {CAIDAS[casa.techo] && (
          <CampoSelect id="casa-caida" etiqueta="Hacia dónde cae" valor={casa.caida} opciones={CAIDAS[casa.techo]} vacio={null} onCambio={cambiar('caida')} />
        )}
        <CampoNumero id="casa-altura" etiqueta="Altura de paredes" unidad="m" valor={casa.altura} onCambio={cambiar('altura')} />
      </div>
    </div>
  );
}
