import { useState } from 'react';
import { useHogar } from '../../hooks/useHogar';
import { CATALOGO_EQUIPOS } from '../../domain/constantes';

export function AgregarEquipo() {
  const { dispatch } = useHogar();
  const [seleccion, setSeleccion] = useState('');

  const agregar = () => {
    const base = seleccion === ''
      ? { nombre: '', potencia: '', uso: 100 }
      : CATALOGO_EQUIPOS[Number(seleccion)];

    dispatch({
      tipo: 'AGREGAR_EQUIPO',
      equipo: {
        id: crypto.randomUUID(),
        nombre: base.nombre,
        potencia: String(base.potencia),
        cantidad: '1',
        horas: '',            // las horas siempre las pone el usuario
        uso: String(base.uso),
      },
    });
    setSeleccion('');
  };

  return (
    <div className="agregar-equipo">
      <label htmlFor="catalogo">Agregar equipo</label>
      <div className="agregar-fila">
        <select id="catalogo" value={seleccion} onChange={(e) => setSeleccion(e.target.value)}>
          <option value="">Equipo personalizado</option>
          {CATALOGO_EQUIPOS.map((c, i) => (
            <option key={c.nombre} value={i}>{c.nombre} ({c.potencia} W)</option>
          ))}
        </select>
        <button type="button" className="primario" onClick={agregar}>Agregar</button>
      </div>
    </div>
  );
}