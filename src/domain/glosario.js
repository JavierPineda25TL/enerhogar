// ===== Cómo leer tu recibo: definiciones sencillas =====

export const GLOSARIO = [
  {
    id: 'kwh', termino: 'kWh (kilovatio hora)',
    definicion: 'Es la unidad de energía que consumes y por la que te cobran. Un equipo de 1.000 W encendido durante 1 hora consume 1 kWh.',
  },
  {
    id: 'kw', termino: 'kW (kilovatio)',
    definicion: 'Es potencia: qué tanta energía pide un equipo en cada instante. kW no es lo mismo que kWh: la potencia (kW) multiplicada por el tiempo (horas) da la energía (kWh).',
  },
  {
    id: 'kvarh', termino: 'kVArh (energía reactiva)',
    definicion: 'Energía que usan motores y transformadores para funcionar, pero que no se convierte en trabajo útil. En los hogares normalmente no se cobra; aparece más en comercios e industrias.',
  },
  {
    id: 'cop', termino: 'COP (pesos colombianos)',
    definicion: 'La moneda en la que se expresan los valores del recibo. El valor en pesos no mide eficiencia: depende de la tarifa, el estrato, los subsidios y otros cobros.',
  },
  {
    id: 'cu', termino: 'Tarifa o costo unitario (CU)',
    definicion: 'Valor de cada kWh antes de subsidios o contribuciones. Lo calcula el comercializador cada mes y aparece en el recibo como "costo unitario" o "CU".',
  },
  {
    id: 'componentes-cu', termino: 'Componentes del CU (G, T, PR, R, D, C)',
    definicion: 'Las partes que suman el costo unitario: generar la energía (G), transportarla por el país (T), las pérdidas (PR), las restricciones de la red (R), distribuirla en tu ciudad (D) y comercializarla (C).',
  },
  {
    id: 'subsistencia', termino: 'Consumo de subsistencia',
    definicion: 'Cantidad de kWh al mes que se considera básica para un hogar. Sobre ese consumo se aplican los subsidios de los estratos 1, 2 y 3. Depende de la altitud del municipio.',
  },
  {
    id: 'subsidio', termino: 'Subsidio',
    definicion: 'Descuento que reciben los estratos 1, 2 y 3 sobre el consumo de subsistencia. Lo que consumas por encima de la subsistencia se cobra a la tarifa completa.',
  },
  {
    id: 'contribucion', termino: 'Contribución',
    definicion: 'Cobro adicional que pagan los estratos 5 y 6 y los usuarios comerciales, que ayuda a financiar los subsidios.',
  },
  {
    id: 'dias', termino: 'Días facturados',
    definicion: 'Cantidad de días entre la lectura anterior y la actual del medidor. No todos los periodos duran lo mismo; por eso conviene comparar el consumo por día (kWh/día).',
  },
  {
    id: 'lectura-real', termino: 'Lectura real',
    definicion: 'El consumo sale de leer tu medidor al inicio y al final del periodo. Es la base más confiable para comparar.',
  },
  {
    id: 'lectura-estimada', termino: 'Lectura estimada o promedio',
    definicion: 'Cuando no se pudo leer el medidor, el comercializador cobra un consumo calculado, por ejemplo con el promedio de meses anteriores. La diferencia se ajusta cuando vuelve a haber lectura real.',
  },
  {
    id: 'refacturacion', termino: 'Refacturación o ajuste',
    definicion: 'Corrección de un cobro de periodos anteriores: por ejemplo, después de una lectura estimada o de un reclamo. Puede subir o bajar el valor del periodo aunque tu consumo no haya cambiado.',
  },
  {
    id: 'cuota-acuerdo', termino: 'Cuota de acuerdo o financiación',
    definicion: 'Pago parcial de una deuda o de un cobro que se difirió a varios meses. Va dentro del valor de la energía, pero no es consumo de este periodo.',
  },
  {
    id: 'calidad', termino: 'Calidad del servicio (DIU, FIU, DIUG, FIUG)',
    definicion: 'DIU son las horas y FIU las veces que te quedaste sin energía en 12 meses. DIUG y FIUG son los máximos que debe garantizar el operador de red. Si se superan, la regulación (Resolución CREG 015 de 2018) prevé compensaciones en la factura, con condiciones.',
  },
  {
    id: 'otros-conceptos', termino: 'Otros conceptos de la factura',
    definicion: 'Cobros que vienen en el mismo recibo pero no son la energía: aseo, alumbrado público, intereses, saldos anteriores, ajustes, cuotas de financiación. No se deben mezclar con el precio del kWh.',
  },
];

export const buscarTermino = (id) => GLOSARIO.find((t) => t.id === id) ?? null;
