// Pastilla que dice de dónde sale cada cifra
const ORIGENES = {
  recibo: { texto: 'Del recibo', titulo: 'Dato copiado de tu factura' },
  calculado: { texto: 'Calculado con tus datos', titulo: 'Cálculo hecho con los datos que escribiste' },
  estimacion: { texto: 'Estimación', titulo: 'Valor aproximado: depende de supuestos y tarifas de referencia' },
};

export function OrigenDato({ tipo }) {
  const o = ORIGENES[tipo];
  if (!o) return null;
  return <span className={`origen origen-${tipo}`} title={o.titulo}>{o.texto}</span>;
}
