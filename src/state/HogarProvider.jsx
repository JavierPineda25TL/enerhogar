import { useReducer, useEffect } from 'react';
import { HogarContext } from './HogarContext';
import { hogarReducer } from './hogarReducer';
import { CLAVE, cargarEstado } from './persistencia';

// Recupera lo que el usuario dejó escrito la última vez (con migración de versiones anteriores)
function leerGuardado() {
  try {
    return cargarEstado(localStorage.getItem(CLAVE));
  } catch {
    return cargarEstado(null);
  }
}

export function HogarProvider({ children }) {
  const [estado, dispatch] = useReducer(hogarReducer, undefined, leerGuardado);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      // el navegador no permite guardar: la app sigue funcionando sin persistencia
    }
  }, [estado]);

  return (
    <HogarContext.Provider value={{ estado, dispatch }}>
      {children}
    </HogarContext.Provider>
  );
}