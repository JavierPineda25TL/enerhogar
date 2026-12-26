import { useMemo } from 'react';
import { useHogar } from './useHogar';
import { aNumero } from '../domain/utilidades';
import { calcularFactura, compararConRecibo } from '../domain/factura';
import { clasificarHogar } from '../domain/clasificacion';
import { analizarHistorial, etiquetasMeses } from '../domain/estadistica';
import { calcularIndicadores } from '../domain/indicadores';
import { analizarInventario } from '../domain/inventario';
import { calcularMedidas } from '../domain/medidas';
import { dimensionarSolar } from '../domain/solar';
import { evaluarMadurez } from '../domain/madurez';
import { comprobarRecibo, hallazgosRecibo } from '../domain/detalle';
import { compararRecibos } from '../domain/recibosAnteriores';
import { diasPeriodo, leerFecha } from '../domain/periodos';
import { evaluarAccion, describirVariaciones } from '../domain/seguimiento';

const ULTIMO = 11;

export function useResultados() {
  const { estado } = useHogar();

  return useMemo(() => {
    const { recibo, parametros } = estado;
    const fin = leerFecha(recibo.fechaFin);
    const hoy = new Date();
    // Mes del recibo: el elegido, o el de la fecha de fin del periodo, o el actual
    const mesRecibo = recibo.mes !== '' ? Number(recibo.mes) : (fin ? fin.getMonth() : hoy.getMonth());
    const anioRecibo = fin ? fin.getFullYear() : hoy.getFullYear();

    // Días del periodo actual: escritos a mano o calculados con las fechas
    const dias = diasPeriodo(recibo);
    const historialEfectivo = estado.historial.map((p, i) =>
      (i === ULTIMO && aNumero(p.dias) === null && dias !== null ? { ...p, dias: String(dias) } : p));

    const factura = calcularFactura(recibo, parametros);
    const comparacionRecibo = compararConRecibo({
      estimado: factura.resultado?.total ?? null,
      ...recibo,
    });
    const historial = analizarHistorial(historialEfectivo);
    const historialKwh = analizarHistorial(historialEfectivo, { unidad: 'kwh' });
    const inventario = analizarInventario(estado.inventario, recibo.kwh);

    const indicadores = calcularIndicadores({
      recibo, parametros, factura: factura.resultado, historial, dias,
    });

    const medidas = calcularMedidas({
      equipos: inventario.equipos,
      activas: estado.medidasActivas,
      costos: estado.costosMedidas,
      costoMarginal: factura.resultado?.costoMarginal ?? null,
      fe: aNumero(parametros.fe),
      kwhRecibo: aNumero(recibo.kwh),
      // La meta se fija en kWh del mes: solo se usa la referencia si está en kWh
      lineaBase: historialKwh.suficiente ? historialKwh.lineaBase : null,
      meta: estado.meta,
    });

    const solar = dimensionarSolar({
      kwh: recibo.kwh,
      ahorro: medidas.resumen.ahorro,
      ...estado.solar,
      costoMarginal: factura.resultado?.costoMarginal ?? null,
      fe: aNumero(parametros.fe),
    });

    return {
      factura,
      comparacionRecibo,
      comprobaciones: comprobarRecibo(recibo),
      hallazgos: hallazgosRecibo(recibo, dias),
      frenteAnterior: estado.recibosAnteriores.length > 0
        ? { anterior: estado.recibosAnteriores.at(-1), filas: compararRecibos(estado.recibosAnteriores.at(-1), recibo) }
        : null,
      dias,
      clasificacion: clasificarHogar(recibo.kwh, recibo.personas),
      historial,
      historialKwh,
      etiquetas: etiquetasMeses(mesRecibo),
      mesRecibo,
      anioRecibo,
      indicadores,
      inventario,
      medidas,
      solar,
      madurez: evaluarMadurez(estado.madurez),
      variaciones: describirVariaciones(historial, mesRecibo),
      acciones: [...estado.acciones]
        .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))
        .map((a) => ({ ...a, evaluacion: evaluarAccion(historialEfectivo, a.fecha, { mesFinal: mesRecibo, anioFinal: anioRecibo }) })),
    };
  }, [estado]);
}
