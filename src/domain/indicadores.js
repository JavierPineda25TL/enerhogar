import { aNumero, formatoNumero as f, formatoPesos as p } from './utilidades';
import { kwhDia } from './periodos';
import { energiaDelConsumo } from './detalle';

// Devuelve los nombres de los requisitos que no se cumplen
const requiere = (requisitos) =>
  Object.entries(requisitos).filter(([, ok]) => !ok).map(([nombre]) => nombre);

// Arma un indicador: si falta algo, no se calcula
function indicador(id, dimension, titulo, falta, calcular) {
  const disponible = falta.length === 0;
  // Origen de la cifra: calculada con tus datos salvo que el cálculo diga otra cosa
  return { id, dimension, titulo, falta, disponible, ...(disponible ? { origen: 'calculado', ...calcular() } : {}) };
}


export function calcularIndicadores({ recibo, parametros, factura, historial, dias = null }) {
  const E = aNumero(recibo.kwh);
  const personas = aNumero(recibo.personas);
  const area = aNumero(recibo.area);
  const ingreso = aNumero(recibo.ingreso);
  const fe = aNumero(parametros.fe);
  const hayE = E !== null;
  const c = historial.comparacion;
  // Gasto en energía: el valor del recibo si el usuario lo identificó; si no, la estimación
  const energiaRecibo = aNumero(recibo.valorEnergia);
  const gastoEnergia = energiaRecibo ?? factura?.total ?? null;
  // El periodo actual en la misma unidad que la referencia
  const actual = historial.porDia ? kwhDia(E, dias) : E;

  return [
    indicador('consumo-diario', 'seguridad', 'Consumo diario promedio',
      requiere({ 'consumo del periodo': hayE, 'días facturados o fechas del periodo': dias > 0 }),
      () => ({
        valor: E / dias,
        unidad: 'kWh/día',
        detalle: `${f(E)} kWh en ${f(dias)} días facturados. Comparar por día evita conclusiones falsas entre periodos de distinta duración.`,
        nivel: null,
      })),

    indicador('variacion-anterior', 'seguridad', 'Variación frente al periodo anterior',
      requiere({ 'dos periodos en el historial': Boolean(c) && (c.variacionKwhDia ?? c.variacionKwh) !== null }),
      () => {
        const porDia = c.variacionKwhDia !== null;
        return {
          valor: porDia ? c.variacionKwhDia : c.variacionKwh,
          unidad: porDia ? '% en kWh/día' : '% en kWh',
          conSigno: true,
          detalle: `Variación del consumo facturado.${porDia ? ` En kWh totales: ${c.variacionKwh > 0 ? '+' : ''}${f(c.variacionKwh)} %.` : ''}${c.aviso ? ` ${c.aviso}` : ''}`,
          nivel: c.duracionDistinta ? { etiqueta: 'Periodos de distinta duración', tono: 'medio' } : null,
        };
      }),

    indicador('intensidad', 'seguridad', 'Intensidad por área',
      requiere({ 'consumo del mes': hayE, 'área de la vivienda': area > 0 }),
      () => ({
        valor: (E * 12) / area,
        unidad: 'kWh/m²·año',
        detalle: 'Índice de consumo por área construida: energía consumida / área.',
        nivel: null,
      })),

    indicador('linea-base', 'seguridad', 'Periodo actual frente a tu referencia',
      requiere({
        'consumo del periodo': hayE,
        '3 periodos de historial': historial.suficiente && historial.lineaBase > 0,
        'días facturados del periodo actual': !historial.porDia || actual !== null,
      }),
      () => {
        const unidad = historial.unidad ?? 'kWh';
        const pct = (actual / historial.lineaBase - 1) * 100;
        return {
          valor: pct,
          unidad: '%',
          conSigno: true,
          detalle: `Historial de referencia: ${f(historial.lineaBase)} ${unidad} (${historial.mesesEnBase} periodos con lectura real).`,
          nivel: pct > 5 ? { etiqueta: 'Por encima de tu referencia', tono: 'malo' }
            : pct < -5 ? { etiqueta: 'Por debajo de tu referencia', tono: 'bueno' }
              : { etiqueta: 'Similar a tu referencia', tono: 'medio' },
        };
      }),

    indicador('per-capita', 'equidad', 'Consumo por persona',
      requiere({ 'consumo del mes': hayE, 'personas en el hogar': personas >= 1 }),
      () => {
        const anual = (E / personas) * 12;
        return {
          valor: E / personas,
          unidad: 'kWh/persona·mes',
          anual,
          detalle: `Unos ${f(anual)} kWh por persona al año. Como contexto, no como calificación: hay referencias internacionales de consumo eléctrico total por país de 400 kWh (relación con la salud), 1.000 kWh (mínimo de energía moderna) y 1.200 a 2.600 kWh por persona al año (países con desarrollo humano alto). Esas cifras incluyen industria y servicios, no solo los hogares.`,
          nivel: null,
        };
      }),

    indicador('costo-aparente', 'equidad', 'Costo unitario aparente',
      requiere({ 'valor del servicio de energía en el recibo': energiaRecibo !== null, 'consumo mayor que cero': E > 0 }),
      () => ({
        valor: energiaDelConsumo(recibo) / E,
        unidad: 'por kWh',
        moneda: true,
        detalle: `Valor del servicio de energía de tu recibo dividido entre los kWh facturados. No incluye otros conceptos de la factura, ni las cuotas, la mora o los ajustes que hayas escrito.${factura ? ` Según la estimación de la app, cada kWh adicional cuesta ${p(factura.costoMarginal)}.` : ''}`,
        nivel: null,
      })),

    indicador('gasto-ingreso', 'equidad', 'Gasto en energía sobre ingreso',
      requiere({ 'factura calculada o valor de energía del recibo': gastoEnergia !== null, 'ingreso mensual': ingreso > 0 }),
      () => {
        const pct = (gastoEnergia / ingreso) * 100;
        return {
          valor: pct,
          unidad: '%',
          origen: energiaRecibo !== null ? 'calculado' : 'estimacion',
          detalle: `Calculado con ${energiaRecibo !== null ? 'el valor del servicio de energía de tu recibo' : 'la factura estimada por la app'}. Asequibilidad: por encima de 10 % se considera señal de pobreza energética.`,
          nivel: pct > 10 ? { etiqueta: 'Riesgo', tono: 'malo' }
            : pct > 6 ? { etiqueta: 'Atento', tono: 'medio' }
              : { etiqueta: 'Asequible', tono: 'bueno' },
        };
      }),

    indicador('huella', 'ambiental', 'Huella de carbono',
      requiere({ 'consumo del mes': hayE, 'factor de emisión': fe !== null }),
      () => {
        const kg = E * fe;
        return {
          valor: kg,
          unidad: 'kg CO₂/mes',
          origen: 'estimacion',
          detalle: `${f((kg * 12) / 1000)} t CO₂ al año con un factor de ${f(fe)} kg CO₂/kWh.`,
          nivel: null,
        };
      }),
  ];
}