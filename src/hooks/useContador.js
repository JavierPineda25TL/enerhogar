import { useEffect, useRef, useState } from 'react';

const reducido = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Anima un número desde su valor anterior hasta el nuevo
export function useContador(objetivo, duracion = 700) {
  const [valor, setValor] = useState(objetivo ?? 0);
  const desde = useRef(objetivo ?? 0);

  useEffect(() => {
    if (objetivo === null || objetivo === undefined || reducido) return undefined;
    const inicio = performance.now();
    const origen = desde.current;
    let id;
    const paso = (t) => {
      const p = Math.min(1, (t - inicio) / duracion);
      const suave = 1 - (1 - p) ** 3;
      const actual = origen + (objetivo - origen) * suave;
      desde.current = actual;
      setValor(actual);
      if (p < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [objetivo, duracion]);

  if (objetivo === null || objetivo === undefined) return null;
  return reducido ? objetivo : valor;
}
