import { useCallback, useEffect, useState } from 'react';

// La vista activa vive en el hash de la URL (#recibo, #solar…) para que
// los botones atrás/adelante del navegador funcionen.
export function useNavegacion(ids) {
  const leer = useCallback(() => {
    const h = window.location.hash.slice(1);
    return ids.includes(h) ? h : ids[0];
  }, [ids]);

  const [activa, setActiva] = useState(leer);

  useEffect(() => {
    const alCambiar = () => setActiva(leer());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, [leer]);

  const ir = useCallback((id) => {
    if (window.location.hash.slice(1) !== id) window.location.hash = id;
    setActiva(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { activa, ir };
}
