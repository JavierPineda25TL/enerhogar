import { useContext } from 'react';
import { HogarContext } from '../state/HogarContext';

export function useHogar() {
  const contexto = useContext(HogarContext);
  if (!contexto) throw new Error('useHogar debe usarse dentro de <HogarProvider>');
  return contexto;
}