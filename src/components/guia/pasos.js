// Los pasos de la guía, en el orden en que conviene copiarlos.
// id: zona del recibo que se levanta. cara: lado de la hoja donde está.
export const PASOS = [
  {
    id: 'valores', cara: 'frente', nivel: 'basico', titulo: 'Los valores que pagas',
    texto: 'Están en los círculos del frente: energía, aseo, alumbrado y seguridad suman el total del mes. Cópialos tal cual, con sus puntos y comas.',
    campos: ['valorEnergia', 'valorAseo', 'valorAlumbrado', 'valorSeguridad', 'totalPagar'],
  },
  {
    id: 'periodo', cara: 'frente', nivel: 'basico', titulo: 'El periodo facturado',
    texto: 'Son las dos fechas que van encima de los círculos. Con ellas la app cuenta los días.',
    campos: ['fechaInicio', 'fechaFin'],
  },
  {
    id: 'estrato', cara: 'frente', nivel: 'basico', titulo: 'Tu estrato',
    texto: 'Aparece debajo de los datos del suscriptor. De todo ese recuadro, es lo único que necesitas.',
    campos: ['estrato', 'tipoUsuario'],
  },
  {
    id: 'historial', cara: 'frente', nivel: 'basico', titulo: 'Los meses anteriores',
    texto: 'El número debajo de cada barra es el consumo de un mes. La primera es la más antigua. La gris de la derecha es el periodo actual: esa no va aquí.',
    campos: ['promedioDiario'], historial: true,
  },
  {
    id: 'lectura', cara: 'reverso', nivel: 'basico', titulo: 'Tu consumo y el medidor',
    texto: 'Voltea la hoja. El consumo en kWh es la última columna, y es la resta de las dos lecturas. Si están las dos y no hay novedad, elige lectura real.',
    campos: ['kwh', 'dias', 'lecturaActual', 'lecturaAnterior', 'factorMultiplo', 'tipoLectura'],
  },
  {
    id: 'cu', cara: 'reverso', nivel: 'basico', titulo: 'El precio de cada kWh',
    texto: 'El CU va al final del recuadro. Las seis letras de arriba son sus partes y son opcionales.',
    campos: ['cu', 'cuG', 'cuT', 'cuPR', 'cuR', 'cuD', 'cuC'],
  },
  {
    id: 'consumo', cara: 'reverso', nivel: 'basico', titulo: 'El subsidio',
    texto: 'Es el valor negativo de la tabla. Puedes copiarlo con el menos: la app lo quita. Los kWh de esa misma fila son los que reciben subsidio.',
    campos: ['subsidioRecibo', 'cs'],
  },
  {
    id: 'conceptos', cara: 'reverso', nivel: 'opcional', titulo: 'Otros cobros de la energía',
    texto: 'Mora, cuotas y redondeos que se suman a tu consumo. Hay dos aproximaciones a decenas: la primera es del consumo y la segunda, de la cuota. Aquí el signo menos sí se escribe.',
    campos: ['ajusteEnergia', 'moraEnergia', 'cuotaAcuerdo', 'ajusteAcuerdo'],
  },
  {
    id: 'aseo', cara: 'reverso', nivel: 'opcional', titulo: 'Los cobros del aseo',
    texto: 'La lista que termina en «Valor Total Aseo». Si un valor empieza por coma, como -,83, cópialo igual.',
    campos: ['aseoMora', 'aseoRedondeo', 'aseoAproximacion', 'aseoCredito', 'aseoDebito', 'aseoFijo', 'aseoVariable'],
  },
  {
    id: 'alumbrado', cara: 'reverso', nivel: 'opcional', titulo: 'El alumbrado público',
    texto: 'La última lista de la columna derecha, justo debajo del aseo.',
    campos: ['alumbradoImpuesto', 'alumbradoMora', 'alumbradoRedondeo', 'alumbradoAproximacion'],
  },
  {
    id: 'tarifaAseo', cara: 'reverso', nivel: 'opcional', titulo: 'La tarifa del aseo',
    texto: 'El detalle de cómo se calcula el aseo. Es el paso más largo y el que menos cambia tus resultados.',
    campos: ['aseoBarridos', 'aseoRecolecciones', 'aseoTarifaMedia', 'aseoVolumen', 'aseoSubsidio', 'aseoCRT', 'aseoTTE', 'aseoCB', 'aseoCDT',
      'aseoCCS', 'aseoDCS', 'aseoOtros', 'aseoDesglose', 'aseoTon1', 'aseoTon2', 'aseoTon3', 'aseoMes1', 'aseoMes2', 'aseoMes3'],
  },
  {
    id: 'cuenta', cara: 'reverso', nivel: 'opcional', titulo: 'Tu estado de cuenta',
    texto: 'Arriba en el reverso: facturas vencidas, financiaciones y tu último pago.',
    campos: ['facturasVencidas', 'montoVencido', 'fechaUltimoPago', 'ultimoPago', 'financiaciones', 'saldoFinanciado', 'tasaMora', 'montoReclamo'],
  },
  {
    id: 'calidad', cara: 'reverso', nivel: 'opcional', titulo: 'Los cortes de luz',
    texto: 'DIU y FIU son las horas y las veces que te quedaste sin servicio. Las que terminan en G son los máximos permitidos.',
    campos: ['diug', 'fiug', 'diu', 'fiu', 'grupoCalidad'],
  },
  {
    id: 'pago', cara: 'frente', nivel: 'opcional', titulo: 'Las fechas de pago',
    texto: 'De vuelta al frente, en el recuadro de la derecha, debajo del total.',
    campos: ['fechaPago', 'fechaSuspension', 'saldoAnterior', 'fechaEmision'],
  },
];

export const BASICOS = PASOS.filter((p) => p.nivel === 'basico');
export const OPCIONALES = PASOS.filter((p) => p.nivel === 'opcional');
