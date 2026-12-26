const TRAZOS = {
  panel: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  recibo: <><path d="M5 2v20l2.3-1.5L9.7 22l2.3-1.5 2.3 1.5 2.4-1.5L19 22V2l-2.3 1.5L14.3 2 12 3.5 9.7 2 7.3 3.5Z" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  guia: <><path d="M13 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6" /><path d="M8 8h8M8 12h3" /><path d="m13 13 8 3-3.5 1.5L16 21Z" /></>,
  voltear: <><path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2" /><path d="M20 3v5h-5M4 21v-5h5" /></>,
  completo: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  indicadores: <><path d="M3.3 19a10 10 0 1 1 17.4 0" /><path d="m12 14 4-4" /><circle cx="12" cy="14" r="1.5" /></>,
  historial: <><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 6-7" /></>,
  equipos: <><path d="M9 2v6M15 2v6" /><path d="M18 8v4a6 6 0 0 1-12 0V8Z" /><path d="M12 18v4" /></>,
  medidas: <><path d="m22 17-8.5-8.5-5 5L2 7" /><path d="M16 17h6v-6" /></>,
  solar: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  gestion: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></>,
  descargar: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
  copiar: <><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  derecha: <path d="M5 12h14M13 6l6 6-6 6" />,
  izquierda: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="M20 6 9 17l-5-5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  rayo: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
  reproducir: <path d="M7 4.5v15l12-7.5Z" />,
  pausa: <path d="M8 5v14M16 5v14" />,
  mapa: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  libro: <><path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5v-2Z" /><path d="M8 7h8M8 11h6" /></>,
  calendario: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
};

export function Icono({ nombre, tamano = 20 }) {
  return (
    <svg className="icono" width={tamano} height={tamano} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TRAZOS[nombre]}
    </svg>
  );
}
