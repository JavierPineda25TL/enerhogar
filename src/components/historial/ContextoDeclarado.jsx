import { MOTIVOS } from '../../domain/seguimiento';

// Lo que el usuario marcó sobre un periodo, con su etiqueta de origen
export function ContextoDeclarado({ motivos = [], nota = '' }) {
  const textos = motivos
    .filter((id) => id !== 'otro')
    .map((id) => MOTIVOS.find((m) => m.id === id)?.etiqueta)
    .filter(Boolean);
  if (motivos.includes('otro') && nota.trim()) textos.push(nota.trim());
  if (textos.length === 0) return null;
  return (
    <p className="declarado">
      <span className="origen origen-declarado">Información declarada por ti</span> {textos.join(' · ')}
    </p>
  );
}
