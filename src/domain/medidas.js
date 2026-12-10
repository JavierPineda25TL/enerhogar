import { aNumero } from './utilidades';
import { MEDIDAS, RANGOS_AHORRO } from './constantes';

// Minúsculas y sin tildes, para comparar nombres de equipos
const normalizar = (texto) =>
  String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const aplica = (medida, equipo) =>
  medida.aplicaA.some((clave) => normalizar(equipo.nombre).includes(clave));

const retornoMeses = (costo, ahorroPesosMes) =>
  costo === null || !ahorroPesosMes ? null : costo / ahorroPesosMes;

export function rangoAhorro(pct) {
  return RANGOS_AHORRO.find((r) => pct <= r.hasta);
}

export function calcularMedidas({ equipos, activas, costos, costoMarginal, fe, kwhRecibo, lineaBase, meta }) {
  const conConsumo = equipos.filter((e) => e.kwh > 0);

  // 1. Medidas que aplican a los equipos del hogar, cada una por separado
  const disponibles = MEDIDAS
    .map((m) => {
      const afectados = conConsumo.filter((e) => aplica(m, e));
      const ahorro = afectados.reduce((a, e) => a + e.kwh * m.reduccion, 0);
      const costo = aNumero(costos[m.id]);
      const ahorroPesos = costoMarginal ? ahorro * costoMarginal : null;
      return {
        ...m,
        afectados: afectados.map((e) => e.nombre),
        ahorro,
        costo,
        ahorroPesos,
        retorno: retornoMeses(costo, ahorroPesos),
        activa: activas.includes(m.id),
      };
    })
    .filter((m) => m.afectados.length > 0);

  // 2. Medidas marcadas, combinadas en cadena sobre cada equipo
  const elegidas = disponibles.filter((m) => m.activa);
  const ahorro = conConsumo.reduce((total, e) => {
    const factor = elegidas
      .filter((m) => aplica(m, e))
      .reduce((f, m) => f * (1 - m.reduccion), 1);
    return total + e.kwh * (1 - factor);
  }, 0);

  const referencia = kwhRecibo > 0 ? kwhRecibo : conConsumo.reduce((a, e) => a + e.kwh, 0);
  const ahorroPct = referencia > 0 ? (ahorro / referencia) * 100 : 0;
  const costoCompleto = elegidas.every((m) => m.costo !== null);
  const costo = elegidas.reduce((a, m) => a + (m.costo ?? 0), 0);
  const ahorroPesos = costoMarginal ? ahorro * costoMarginal : null;

  const resumen = {
    cantidad: elegidas.length,
    ahorro,
    ahorroPct,
    ahorroPesos,
    costo,
    costoCompleto,
    retorno: costoCompleto ? retornoMeses(costo, ahorroPesos) : null,
    co2Anual: fe !== null ? ahorro * fe * 12 : null,
    rango: elegidas.length > 0 ? rangoAhorro(ahorroPct) : null,
  };

  // 3. Meta energética sobre el historial de referencia (o el consumo del mes si no hay historial)
  const base = lineaBase ?? (kwhRecibo > 0 ? kwhRecibo : null);
  let metaResultado = null;
  if (base !== null) {
    const objetivo = base * (1 - meta / 100);
    const proyectado = kwhRecibo !== null ? kwhRecibo - ahorro : null;
    metaResultado = {
      base,
      origen: lineaBase !== null ? 'historial de referencia' : 'consumo del mes',
      porcentaje: meta,
      objetivo,
      proyectado,
      alcanza: proyectado !== null && proyectado <= objetivo,
      faltante: proyectado !== null ? Math.max(0, proyectado - objetivo) : null,
    };
  }

  return { disponibles, resumen, meta: metaResultado };
}