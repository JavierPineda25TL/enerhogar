// Recorrido del sol y energía que recibe cada panel. Modelo de día promedio mensual:
// posición solar de Spencer, difusa de Erbs, reparto por horas de Collares-Pereira y Rabl
// y Liu y Jordan, y cielo isótropo (Duffie y Beckman, Solar Engineering of Thermal Processes).
export const VALLEDUPAR = { lat: 10.465, lon: -73.25 };
// Promedio anual medido en la estación Fedearroz de Valledupar: 5.280 Wh/m² al día (UPME, PERS Cesar)
export const HSP_VALLEDUPAR = 5.3;
export const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const DIA_TIPICO = [17, 47, 75, 105, 135, 162, 198, 228, 258, 288, 318, 344]; // Klein (1977)
const MERIDIANO = -75;            // hora legal de Colombia, UTC−5
const CONSTANTE_SOLAR = 1.367;    // kW/m²
const ALBEDO = 0.2;
const PASO = 0.25;                // horas
const RAD = Math.PI / 180;

function astro(dia) {
  const b = (2 * Math.PI * (dia - 1)) / 365;
  return {
    declinacion: 0.006918 - 0.399912 * Math.cos(b) + 0.070257 * Math.sin(b) - 0.006758 * Math.cos(2 * b)
      + 0.000907 * Math.sin(2 * b) - 0.002697 * Math.cos(3 * b) + 0.00148 * Math.sin(3 * b),
    ecuacion: 229.18 * (0.000075 + 0.001868 * Math.cos(b) - 0.032077 * Math.sin(b)
      - 0.014615 * Math.cos(2 * b) - 0.040849 * Math.sin(2 * b)), // minutos
    distancia: 1 + 0.033 * Math.cos((2 * Math.PI * dia) / 365),
  };
}

const anguloHorario = (hora, ecuacion, lon) => (hora + (4 * (lon - MERIDIANO) + ecuacion) / 60 - 12) * 15 * RAD;

// Dirección del sol [oriente, norte, arriba] un día del año (1 a 365) a una hora de reloj
export function posicionSol(dia, hora, { lat, lon } = VALLEDUPAR) {
  const { declinacion: d, ecuacion } = astro(dia);
  const w = anguloHorario(hora, ecuacion, lon);
  const f = lat * RAD;
  return [
    -Math.cos(d) * Math.sin(w),
    Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(w) * Math.sin(f),
    Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(w),
  ];
}

export const alturaSol = (s) => Math.asin(s[2]) / RAD;
export const azimutSol = (s) => ((Math.atan2(s[0], s[1]) / RAD) + 360) % 360;

function extraterrestre(dia, lat) {
  const { declinacion: d, distancia } = astro(dia);
  const f = lat * RAD;
  const ws = Math.acos(-Math.tan(f) * Math.tan(d));
  return {
    ws,
    h0: (24 / Math.PI) * CONSTANTE_SOLAR * distancia
      * (Math.cos(f) * Math.cos(d) * Math.sin(ws) + ws * Math.sin(f) * Math.sin(d)),
  };
}

// Horas sol pico de un día: reparte el promedio del año según la altura del sol.
// No conoce las temporadas de lluvia: supone la misma nubosidad todo el año.
export function hspDelDia(dia, hsp, lat = VALLEDUPAR.lat) {
  const media = DIA_TIPICO.reduce((s, d, m) => s + extraterrestre(d, lat).h0 * DIAS_MES[m], 0) / 365;
  return (hsp * extraterrestre(dia, lat).h0) / media;
}

// Radiación sobre el suelo a una hora, en kW/m²: directa (hacia el sol), difusa y global
export function radiacion(dia, hora, hspDia, lugar = VALLEDUPAR) {
  const sol = posicionSol(dia, hora, lugar);
  const { ws, h0 } = extraterrestre(dia, lugar.lat);
  const w = anguloHorario(hora, astro(dia).ecuacion, lugar.lon);
  if (sol[2] <= 0 || Math.abs(w) >= ws) return { sol, directa: 0, difusa: 0, global: 0 };

  const k = Math.min(0.8, Math.max(0.3, hspDia / h0));
  const fraccion = ws <= 81.4 * RAD
    ? 1.391 - 3.56 * k + 4.189 * k ** 2 - 2.137 * k ** 3
    : 1.311 - 3.022 * k + 3.427 * k ** 2 - 1.821 * k ** 3;
  const rd = ((Math.PI / 24) * (Math.cos(w) - Math.cos(ws))) / (Math.sin(ws) - ws * Math.cos(ws));
  const a = 0.409 + 0.5016 * Math.sin(ws - 60 * RAD);
  const b = 0.6609 - 0.4767 * Math.sin(ws - 60 * RAD);
  const global = hspDia * rd * (a + b * Math.cos(w));
  const difusa = Math.min(global, hspDia * fraccion * rd);
  // Con el sol rasante el cociente se dispara; por debajo de 3° se limita
  return { sol, directa: (global - difusa) / Math.max(sol[2], 0.05), difusa, global };
}

// Cómo llega el sol a una superficie: ángulo entre el rayo y la perpendicular (0° = de frente),
// parte de la luz directa que aprovecha y radiación total en kW/m²
export function incidencia({ sol, directa, difusa, global }, normal) {
  const cos = sol[2] > 0 ? sol[0] * normal[0] + sol[1] * normal[1] + sol[2] * normal[2] : -1;
  const aprovecha = Math.max(0, cos);
  return {
    angulo: Math.acos(Math.min(1, Math.max(-1, cos))) / RAD,
    aprovecha,
    recibe: directa * aprovecha + (difusa * (1 + normal[2])) / 2 + (global * ALBEDO * (1 - normal[2])) / 2,
  };
}

// Horas sol pico que recibe un plano en cada mes (kWh/m² al día)
export function radiacionPlano(normal, hsp, lugar = VALLEDUPAR) {
  return DIA_TIPICO.map((dia) => {
    const h = hspDelDia(dia, hsp, lugar.lat);
    let suma = 0;
    for (let hora = 5 + PASO / 2; hora < 19; hora += PASO) {
      suma += incidencia(radiacion(dia, hora, h, lugar), normal).recibe * PASO;
    }
    return suma;
  });
}

export const anual = (porMes) => porMes.reduce((s, h, m) => s + h * DIAS_MES[m], 0);

// Lo que recibe cada superficie a lo largo de un día, en kW/m²
export function curvaDia(normales, dia, hsp, lugar = VALLEDUPAR) {
  const h = hspDelDia(dia, hsp, lugar.lat);
  const puntos = [];
  for (let hora = 5; hora <= 19; hora += 0.25) {
    const r = radiacion(dia, hora, h, lugar);
    puntos.push({ hora, valores: normales.map((n) => incidencia(r, n).recibe) });
  }
  return puntos;
}

// Hora de reloj a la que el sol cruza el horizonte, y la del punto más alto
export function horasDeSol(dia, lugar = VALLEDUPAR) {
  const { ws } = extraterrestre(dia, lugar.lat);
  const mediodia = 12 - (4 * (lugar.lon - MERIDIANO) + astro(dia).ecuacion) / 60;
  const media = ws / RAD / 15;
  return { sale: mediodia - media, mediodia, pone: mediodia + media };
}

export function horaTexto(hora) {
  const min = Math.round(hora * 60);
  const h = Math.floor(min / 60);
  return `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}

export function mesDelDia(dia) {
  let resto = dia;
  const mes = DIAS_MES.findIndex((d) => { if (resto <= d) return true; resto -= d; return false; });
  return { mes, fecha: resto };
}
