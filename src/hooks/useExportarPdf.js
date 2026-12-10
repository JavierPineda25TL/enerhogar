import { useCallback, useEffect, useState } from 'react';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const cuadro = () => new Promise((r) => requestAnimationFrame(() => r()));

// Muestra todas las vistas con el ancho de una hoja A4, deja que los
// gráficos se vuelvan a medir y abre el diálogo de impresión
// (allí se elige "Guardar como PDF").
export function useExportarPdf() {
  const [preparando, setPreparando] = useState(false);

  useEffect(() => {
    const terminar = () => setPreparando(false);
    window.addEventListener('afterprint', terminar);
    return () => window.removeEventListener('afterprint', terminar);
  }, []);

  const exportar = useCallback(async () => {
    setPreparando(true);
    await cuadro();
    await cuadro();
    await esperar(450);

    const tituloOriginal = document.title;
    const fecha = new Date().toISOString().slice(0, 10);
    document.title = `Informe energético ${fecha}`; // nombre sugerido del PDF
    window.print();
    document.title = tituloOriginal;
    // Algunos navegadores no lanzan afterprint: se cierra de todos modos
    setTimeout(() => setPreparando(false), 600);
  }, []);

  return { preparando, exportar };
}
