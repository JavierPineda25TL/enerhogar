// ===== Alcance de la app: qué se puede y qué no se puede concluir =====
// La plataforma es informativa: la factura no permite diagnosticar causas.

export const LIMITES_FACTURA = [
  { si: 'Consumo facturado, días y valor del periodo', no: 'Qué equipo consume más o está dañado' },
  { si: 'Tendencia histórica del mismo suministro', no: 'La causa exacta de un aumento o una disminución' },
  { si: 'Consumo diario promedio', no: 'La eficiencia real de la vivienda' },
  { si: 'Variación entre periodos', no: 'El ahorro atribuible a una acción' },
  { si: 'Total facturado', no: 'El precio puro de la energía si no se separan otros conceptos' },
  { si: 'Periodos inusuales que conviene revisar', no: 'Fraude, error del medidor o cobro indebido' },
];

export const ADVERTENCIAS = [
  'Una alerta de consumo inusual es una señal para revisar, no un diagnóstico.',
  'No abras tableros eléctricos ni manipules el medidor; las revisiones las hace personal certificado.',
  'No desconectes equipos médicos, de seguridad ni esenciales.',
  'Los ahorros son estimaciones: dependen de tarifas, impuestos, subsidios, contribuciones y otros conceptos.',
  'La app no reemplaza al comercializador, al operador de red, a la CREG, a la Superintendencia de Servicios Públicos ni a un auditor energético, ni los canales de reclamación del usuario.',
];

export const FUNDAMENTOS = [
  'Trilema energético: seguridad, equidad y sostenibilidad ambiental.',
  'Indicadores e historial de referencia inspirados en el enfoque de las normas ISO 50001 e ISO 50006, adaptado de forma informativa al hogar.',
  'Rango habitual (media ± 2 desviaciones), CUSUM y diagrama de Pareto para ver variaciones y los equipos que más pesan en el consumo estimado.',
  'Consumo por día (kWh/día) para comparar periodos de distinta duración.',
  'Subsidios y contribuciones por estrato con valores de referencia editables.',
];

export const MARCO_NORMATIVO = [
  { norma: 'Ley 142 de 1994, artículos 147 y 148', texto: 'La factura debe permitir entender cómo se determinaron y valoraron los consumos y compararlos con periodos anteriores.' },
  { norma: 'Ley 697 de 2001', texto: 'Uso racional y eficiente de la energía.' },
  { norma: 'Ley 1715 de 2014 y Ley 2099 de 2021', texto: 'Fuentes no convencionales de energía, autoconsumo y transición energética.' },
  { norma: 'PAI-PROURE 2022-2030 (UPME)', texto: 'Plan de acción indicativo para el uso racional y eficiente de la energía.' },
  { norma: 'ISO 50001, ISO 50006 e ISO 50015', texto: 'Referencias conceptuales sobre gestión de la energía, indicadores, línea de referencia y medición de resultados.' },
  { norma: 'Factor de emisión del Sistema Interconectado Nacional (UPME)', texto: 'Se usa para estimar las emisiones de CO₂ asociadas al consumo.' },
];

export const ACLARACION_ISO = 'La app no está certificada y su uso no implica cumplimiento de ninguna norma ISO.';

export const PRIVACIDAD ='Tus datos se guardan solo en este navegador. No se envían a ningún servidor.';
