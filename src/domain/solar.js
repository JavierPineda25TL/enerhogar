import { aNumero } from './utilidades';

const EFICIENCIA_PANEL = 0.21; // área ≈ W / (1.000 W/m² × eficiencia)
const DIAS_MES = 30;

export function dimensionarSolar({ kwh, ahorro, hsp, pr, cobertura, panelW, costoKwp, costoMarginal, fe }) {
  const E = aNumero(kwh);
  const H = aNumero(hsp);
  const R = aNumero(pr);
  const C = aNumero(cobertura);
  const W = aNumero(panelW);
  const costo = aNumero(costoKwp);

  const faltan = [];
  if (!(E > 0)) faltan.push('consumo del mes');
  if (!(H > 0)) faltan.push('horas sol pico');
  if (!(R > 0 && R <= 1)) faltan.push('rendimiento PR entre 0 y 1');
  if (!(C > 0 && C <= 100)) faltan.push('cobertura entre 1 y 100 %');
  if (!(W > 0)) faltan.push('potencia del panel');
  if (faltan.length > 0) return { resultado: null, faltan };

  const porKwp = DIAS_MES * H * R;               // kWh al mes que produce 1 kWp
  const restante = Math.max(0, E - ahorro);      // consumo después de las medidas
  const aCubrir = (restante * C) / 100;

  const kwpNecesario = aCubrir / porKwp;
  const paneles = Math.ceil((kwpNecesario * 1000) / W - 1e-9);
  const kwpInstalado = (paneles * W) / 1000;
  const area = (paneles * W) / (1000 * EFICIENCIA_PANEL);
  const generacion = kwpInstalado * porKwp;
  const aprovechada = Math.min(generacion, restante); // lo que sobra no se valora

  const inversion = costo !== null ? kwpInstalado * costo : null;
  const ahorroPesos = costoMarginal ? aprovechada * costoMarginal : null;
  const retorno = inversion !== null && ahorroPesos ? inversion / ahorroPesos : null;

  return {
    resultado: {
      restante,
      aCubrir,
      kwpNecesario,
      kwpInstalado,
      paneles,
      area,
      generacion,
      inversion,
      ahorroPesos,
      retorno, // en meses
      co2Anual: fe !== null ? aprovechada * fe * 12 : null,
      kwpSinMedidas: ((E * C) / 100) / porKwp,
    },
    faltan,
  };
}