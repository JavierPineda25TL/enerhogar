export function Tabs({ opciones, activa, onCambio, etiqueta }) {
  return (
    <div className="tabs" role="tablist" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button key={o.id} type="button" role="tab"
          aria-selected={o.id === activa} disabled={o.deshabilitada}
          onClick={() => onCambio(o.id)}>
          {o.etiqueta}
        </button>
      ))}
    </div>
  );
}
