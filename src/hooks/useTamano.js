import { useEffect, useState } from 'react';

export function useTamano(ref) {
  const [tamano, setTamano] = useState({ ancho: 0, alto: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new ResizeObserver(([entrada]) => {
      const { width, height } = entrada.contentRect;
      setTamano({ ancho: Math.round(width), alto: Math.round(height) });
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, [ref]);

  return tamano;
}