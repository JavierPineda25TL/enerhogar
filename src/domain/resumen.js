import { aNumero, formatoNumero as f, formatoPesos as p } from './utilidades';

const LECTURA = { real: 'real', estimada: 'estimada', promedio: 'promedio', ajuste: 'de ajuste o refacturación' };

// Texto plano que se copia o va a la portada del informe. Sin datos que identifiquen a la persona.
export function generarResumen({ recibo, factura, comparacionRecibo, dias = null, clasificacion, historial, medidas, solar, madurez }) {
  const lineas = ['EnerHogar — Informe del hogar'];
  const E = aNumero(recibo.kwh);

  if (recibo.fechaInicio && recibo.fechaFin) lineas.push(`Periodo facturado: ${recibo.fechaInicio} a ${recibo.fechaFin}`);
  if (E !== null) {
    const porDia = dias > 0 ? ` en ${f(dias)} días (${f(E / dias)} kWh por día)` : '';
    lineas.push(`Consumo del periodo: ${f(E)} kWh${porDia}`);
  }
  if (LECTURA[recibo.tipoLectura]) lineas.push(`Tipo de lectura: ${LECTURA[recibo.tipoLectura]}`);
  if (comparacionRecibo?.totalPagar != null) lineas.push(`Total a pagar del recibo: ${p(comparacionRecibo.totalPagar)}`);
  if (comparacionRecibo?.energiaRecibo != null) lineas.push(`Valor del servicio de energía: ${p(comparacionRecibo.energiaRecibo)}`);
  if (comparacionRecibo?.otrosConceptos != null) lineas.push(`Otros conceptos de la factura: ${p(comparacionRecibo.otrosConceptos)}`);
  if (factura.resultado) lineas.push(`Energía estimada por la app: ${p(factura.resultado.total)}`);
  if (clasificacion) lineas.push(`Escala orientativa: letra ${clasificacion.letra} (${f(clasificacion.kwhPersona)} kWh por persona)`);
  if (historial.suficiente) {
    lineas.push(`Historial de referencia: ${f(historial.lineaBase)} ${historial.unidad ?? 'kWh'} (${historial.mesesEnBase} periodos)`);
  }
  const c = historial.comparacion;
  if (c && (c.variacionKwhDia ?? c.variacionKwh) !== null) {
    const v = c.variacionKwhDia ?? c.variacionKwh;
    lineas.push(`Variación del consumo facturado frente al periodo anterior: ${v > 0 ? '+' : ''}${f(v)} % ${c.variacionKwhDia !== null ? 'en kWh por día' : 'en kWh'}`);
  }

  const r = medidas.resumen;
  if (r.cantidad > 0) {
    const pesos = r.ahorroPesos === null ? '' : ` (${p(r.ahorroPesos)} al mes)`;
    lineas.push(`Ahorro estimado con ${r.cantidad} ${r.cantidad === 1 ? 'medida' : 'medidas'}: ${f(r.ahorro)} kWh/mes${pesos}`);
  }
  if (medidas.meta) lineas.push(`Meta: ${f(medidas.meta.objetivo)} kWh al mes (−${medidas.meta.porcentaje} %)`);
  if (solar.resultado) lineas.push(`Sistema solar estimado: ${f(solar.resultado.kwpInstalado)} kWp con ${solar.resultado.paneles} paneles`);
  if (madurez) lineas.push(`Autoevaluación de gestión (orientativa): ${madurez.nombreNivel}`);

  return lineas.join('\n');
}
