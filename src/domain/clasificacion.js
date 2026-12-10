import { aNumero } from './utilidades';
import { ESCALA } from './constantes';

// Ubica el hogar en la escala A–G según kWh por persona al mes
export function clasificarHogar(kwh, personas) {
  const E = aNumero(kwh);
  const p = aNumero(personas);
  if (E === null || p === null || p < 1) return null;

  const kwhPersona = E / p;
  const indice = ESCALA.findIndex((nivel) => kwhPersona <= nivel.max);
  return { ...ESCALA[indice], indice, kwhPersona };
}