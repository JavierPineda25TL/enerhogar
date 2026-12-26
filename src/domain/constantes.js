import { periodoVacio } from './periodos';
import { CASA_INICIAL } from './cubierta';
import { CAMPOS_DETALLE } from './detalle';

// Valores de referencia; el usuario los verifica con su comercializador y los edita
export const PARAMETROS_TARIFARIOS = {
  subsidio1: '60', subsidio2: '50', subsidio3: '15', // % de subsidio sobre el consumo de subsistencia
  contribucion: '20',                                 // % de contribución de estratos 5, 6 y comercial
  subsistenciaBaja: '173', subsistenciaAlta: '130',   // kWh de subsistencia según altitud
};

// ===== Estado inicial: todo lo del hogar vacío =====
// Los campos numéricos se guardan como texto ('') mientras el usuario escribe;
// la conversión a número se hace en el dominio con aNumero().
export const ESTADO_INICIAL = {
  recibo: {
    kwh: '', cu: '', estrato: '', cs: 'baja', personas: '', area: '', ingreso: '', mes: '',
    fechaInicio: '', fechaFin: '', dias: '', tipoLectura: '',
    totalPagar: '', valorEnergia: '', subsidioRecibo: '', contribucionRecibo: '', comercializador: '',
    tipoUsuario: '', valorAseo: '', valorAlumbrado: '', valorSeguridad: '',
    ...Object.fromEntries(CAMPOS_DETALLE.map((c) => [c, ''])), // resto de valores de la factura
  },
  recibosAnteriores: [],                    // recibos ya cerrados, del más antiguo al más reciente
  historial: Array.from({ length: 12 }, periodoVacio), // { kwh, dias, tipoLectura, nota, motivos } por periodo
  inventario: [],                           // el usuario agrega sus equipos
  medidasActivas: [],
  costosMedidas: {},                        // costo cotizado por el usuario, por id de medida
  meta: 10,                                 // % de reducción que se propone
  parametros: { fe: '0.22', ...PARAMETROS_TARIFARIOS }, // factor de emisión y tarifas de referencia, editables
  solar: { hsp: '', pr: '0.8', cobertura: '', panelW: '', costoKwp: '' },
  casa: CASA_INICIAL,                       // forma, cubierta y paneles de la casa en 3D
  madurez: Array(6).fill(null),             // sin responder
  acciones: [],                             // { id, medidaId | null, descripcion, fecha, costo }
};

// ===== Parámetros normativos y de referencia =====
// Opciones de consumo de subsistencia con los kWh de los parámetros editables
export function opcionesSubsistencia(parametros = PARAMETROS_TARIFARIOS) {
  return [
    { valor: 'baja', etiqueta: `${parametros.subsistenciaBaja} kWh (menos de 1.000 m s. n. m.)` },
    { valor: 'alta', etiqueta: `${parametros.subsistenciaAlta} kWh (1.000 m s. n. m. o más)` },
  ];
}

export const ESTRATOS = [
  { valor: '1', etiqueta: 'Estrato 1' }, { valor: '2', etiqueta: 'Estrato 2' },
  { valor: '3', etiqueta: 'Estrato 3' }, { valor: '4', etiqueta: 'Estrato 4' },
  { valor: '5', etiqueta: 'Estrato 5' }, { valor: '6', etiqueta: 'Estrato 6' },
  { valor: 'comercial', etiqueta: 'Comercial' },
];

// Escala tipo RETIQ en kWh por persona al mes (cortes propuestos para el proyecto)
export const ESCALA = [
  { letra: 'A', max: 40, color: '#00a651' },
  { letra: 'B', max: 60, color: '#4cb848' },
  { letra: 'C', max: 80, color: '#bed630' },
  { letra: 'D', max: 100, color: '#fff200' },
  { letra: 'E', max: 130, color: '#fdb913' },
  { letra: 'F', max: 170, color: '#f37021' },
  { letra: 'G', max: Infinity, color: '#ed1c24' },
];

// Referencias internacionales de consumo eléctrico total por país, kWh/persona/año (solo contexto)
export const UMBRALES_PER_CAPITA = [
  { valor: 400, etiqueta: 'Correlación con salud' },
  { valor: 1000, etiqueta: 'Mínimo de energía moderna' },
  { valor: 1200, etiqueta: 'IDH alto (rango bajo)' },
  { valor: 2600, etiqueta: 'IDH alto (rango alto)' },
];

// Catálogo de ayuda: potencia y factor de uso típicos. El usuario los ajusta.
export const CATALOGO_EQUIPOS = [
  { nombre: 'Aire acondicionado convencional', potencia: 1100, uso: 70 },
  { nombre: 'Aire acondicionado inverter', potencia: 900, uso: 50 },
  { nombre: 'Nevera', potencia: 180, uso: 40 },
  { nombre: 'Ventilador', potencia: 60, uso: 100 },
  { nombre: 'Televisor', potencia: 100, uso: 100 },
  { nombre: 'Bombillo LED', potencia: 9, uso: 100 },
  { nombre: 'Bombillo ahorrador', potencia: 20, uso: 100 },
  { nombre: 'Computador de escritorio', potencia: 150, uso: 100 },
  { nombre: 'Portátil', potencia: 60, uso: 100 },
  { nombre: 'Plancha', potencia: 1200, uso: 100 },
  { nombre: 'Lavadora', potencia: 500, uso: 100 },
  { nombre: 'Microondas', potencia: 1100, uso: 100 },
  { nombre: 'Router', potencia: 10, uso: 100 },
  { nombre: 'Equipos en standby', potencia: 20, uso: 100 },
];

// Medidas: el % de reducción es una referencia; el costo lo pone el usuario
export const MEDIDAS = [
  { id: 'termostato', nombre: 'Termostato del aire en 24 °C y puertas cerradas', aplicaA: ['aire'], reduccion: 0.15, tipo: 'Bajo costo' },
  { id: 'menos-horas-aire', nombre: 'Dos horas menos de aire al día con ventilador de apoyo', aplicaA: ['aire'], reduccion: 0.25, tipo: 'Bajo costo' },
  { id: 'standby', nombre: 'Regleta con interruptor para cortar el standby', aplicaA: ['standby', 'router'], reduccion: 0.6, tipo: 'Bajo costo' },
  { id: 'mantenimiento', nombre: 'Limpieza de filtros y empaques', aplicaA: ['aire', 'nevera'], reduccion: 0.08, tipo: 'Bajo costo' },
  { id: 'led', nombre: 'Cambiar bombillos ahorradores por LED', aplicaA: ['ahorrador'], reduccion: 0.55, tipo: 'Bajo costo' },
  { id: 'nevera-a', nombre: 'Nevera nueva con etiqueta RETIQ A', aplicaA: ['nevera'], reduccion: 0.35, tipo: 'Costo moderado' },
  { id: 'inverter', nombre: 'Cambiar el aire convencional por inverter', aplicaA: ['convencional'], reduccion: 0.4, tipo: 'Cambio tecnológico' },
];

// Matriz de gestión energética adaptada al hogar (autoevaluación voluntaria)
export const MATRIZ = [
  { dimension: 'Meta', niveles: ['Sin meta de consumo', 'Idea vaga de ahorrar', 'Meta mensual de kWh', 'Meta anotada y revisada cada mes', 'Meta revisada y ajustada en familia'] },
  { dimension: 'Responsable', niveles: ['Nadie se encarga', 'Alguien a ratos', 'Una persona responsable', 'Responsable con apoyo de todos', 'Todos asumen su parte'] },
  { dimension: 'Información', niveles: ['No leo el recibo', 'Miro solo el valor a pagar', 'Leo kWh e historial', 'Comparo con meses anteriores', 'Llevo mis propios registros'] },
  { dimension: 'Monitoreo', niveles: ['Ninguno', 'Reviso cuando llega caro', 'Anoto la lectura mensual', 'Leo el medidor cada semana', 'Medición por equipo o en línea'] },
  { dimension: 'Hábitos', niveles: ['Nadie habla del tema', 'Avisos sueltos', 'Acuerdos en casa', 'Rutinas establecidas', 'Es parte de la cultura familiar'] },
  { dimension: 'Compras', niveles: ['Compro lo más barato', 'Miro el precio y algo el consumo', 'Reviso la etiqueta RETIQ', 'Elijo por costo de ciclo de vida', 'Invierto con plan y retorno calculado'] },
];

export const NIVELES_COMPETENCIA = ['Incompetencia inconsciente', 'Incompetencia consciente', 'Competencia consciente', 'Competencia inconsciente'];

export const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const TIPOS_USUARIO = [
  { valor: 'hogar', etiqueta: 'Hogar' },
  { valor: 'arrendatario', etiqueta: 'Arrendatario' },
  { valor: 'propietario', etiqueta: 'Propietario' },
  { valor: 'comercio', etiqueta: 'Pequeño comercio' },
];

// Ahorros típicos de un sistema de gestión de la energía (referencia internacional)
export const RANGOS_AHORRO = [
  { hasta: 5, nombre: 'Por debajo de lo típico', tiempo: '', rango: 'menos de 5 %' },
  { hasta: 15, nombre: 'Bajo costo', tiempo: '1 – 2 años', rango: '5 – 15 %' },
  { hasta: 30, nombre: 'Costo moderado, esfuerzo significativo', tiempo: '3 – 5 años', rango: '15 – 30 %' },
  { hasta: Infinity, nombre: 'Grandes inversiones, cambios tecnológicos', tiempo: 'Largo plazo', rango: '30 – 50 %' },
];

export const RECOMENDACIONES_NIVEL = [
  'Todavía no se sabe cuánto ni en qué se consume. Empieza por leer el historial del recibo cada mes.',
  'Ya sabes que el consumo importa. El siguiente paso es medir por equipo y fijar una meta mensual.',
  'Hay meta, registros y responsables. Mantén el ciclo de planear, hacer, verificar y actuar cada mes.',
  'La gestión de la energía ya es un hábito de la casa. Comparte la experiencia con vecinos y familiares.',
];