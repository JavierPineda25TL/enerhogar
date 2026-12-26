import { aNumero } from './utilidades';

// Geometría de la casa base y su cubierta.
// Plano del mundo en metros: x al oriente, y al norte, z hacia arriba, con la casa en el centro.
// Plano de la casa: u a lo ancho (0 = izquierda, vista desde el frente) y v a lo profundo (0 = frente).
export const CASA_INICIAL = {
  ubicacion: null,                // [latitud, longitud] aproximadas; null = centro de Valledupar
  ancho: '8', fondo: '14', altura: '3',
  frente: '180',                  // hacia dónde mira la fachada: 0 norte, 90 oriente, 180 sur
  techo: 'dos', caida: 'frente', inclinacion: '15',
  posicion: 'vertical',           // de los paneles
  paneles: [],                    // identificadores de las celdas ocupadas
};

export const TECHOS = [
  { valor: 'plana', etiqueta: 'Placa plana' },
  { valor: 'una', etiqueta: 'Una caída' },
  { valor: 'dos', etiqueta: 'Dos caídas' },
  { valor: 'cuatro', etiqueta: 'Cuatro caídas' },
];
const LADOS = {
  una: { frente: ['frente'], atras: ['atras'], izquierda: ['izquierda'], derecha: ['derecha'] },
  dos: { frente: ['frente', 'atras'], izquierda: ['izquierda', 'derecha'] },
  cuatro: { frente: ['frente', 'atras', 'izquierda', 'derecha'] },
};
export const CAIDAS = {
  una: [
    { valor: 'frente', etiqueta: 'Hacia el frente' }, { valor: 'atras', etiqueta: 'Hacia atrás' },
    { valor: 'izquierda', etiqueta: 'Hacia la izquierda' }, { valor: 'derecha', etiqueta: 'Hacia la derecha' },
  ],
  dos: [{ valor: 'frente', etiqueta: 'Frente y atrás' }, { valor: 'izquierda', etiqueta: 'A los dos lados' }],
};

const ANCHO_PANEL = 1.134;        // medida usual de los módulos residenciales
const EFICIENCIA_PANEL = 0.21;    // la misma que usa el dimensionamiento
const MARGEN = 0.3;               // borde libre para fijar y caminar
const SEPARACION = 0.03;
const ALZADO = 0.1;               // separación entre el panel y la cubierta
const RAD = Math.PI / 180;

const RUMBOS = ['norte', 'nororiente', 'oriente', 'suroriente', 'sur', 'suroccidente', 'occidente', 'noroccidente'];
export const rumbo = (azimut) => RUMBOS[Math.round((((azimut % 360) + 360) % 360) / 45) % 8];

function medida(casa, campo, min, max) {
  const n = aNumero(casa[campo]);
  return Math.min(max, Math.max(min, n ?? Number(CASA_INICIAL[campo])));
}

export function medidas(casa) {
  return {
    ancho: medida(casa, 'ancho', 4, 40),
    fondo: medida(casa, 'fondo', 4, 40),
    altura: medida(casa, 'altura', 2, 15),
    frente: medida(casa, 'frente', 0, 360),
    inclinacion: casa.techo === 'plana' ? 0 : medida(casa, 'inclinacion', 0, 45),
  };
}

export const area = (p) => Math.abs(p.reduce((s, [x, y], i) => {
  const [a, b] = p[(i + 1) % p.length];
  return s + x * b - a * y;
}, 0)) / 2;

export function contiene(p, [x, y]) {
  let dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[i];
    const [bx, by] = p[j];
    if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dentro = !dentro;
  }
  return dentro;
}

// Conserva la parte del polígono donde f(punto) ≥ 0, con f lineal
function recortar(p, f) {
  const r = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const fa = f(a);
    const fb = f(b);
    if (fa >= 0) r.push(a);
    if ((fa > 0 && fb < 0) || (fa < 0 && fb > 0)) {
      const t = fa / (fa - fb);
      r.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  });
  return r;
}

// Coordenadas propias de cada lado: `a` a lo largo del alero y `d` desde el alero hacia arriba
function ejesLado(lado, { ancho, fondo }) {
  switch (lado) {
    case 'atras': return { d: ([, v]) => fondo - v, local: (a, d) => [a, fondo - d], a: ([u]) => u, baja: [0, 1] };
    case 'izquierda': return { d: ([u]) => u, local: (a, d) => [d, a], a: ([, v]) => v, baja: [-1, 0] };
    case 'derecha': return { d: ([u]) => ancho - u, local: (a, d) => [ancho - d, a], a: ([, v]) => v, baja: [1, 0] };
    default: return { d: ([, v]) => v, local: (a, d) => [a, d], a: ([u]) => u, baja: [0, -1] };
  }
}

export function construirCasa(casa) {
  const m = medidas(casa);
  const f = m.frente * RAD;
  // Desde el frente y mirando hacia la casa: u va a la derecha y v hacia el fondo
  const U = [-Math.cos(f), Math.sin(f)];
  const V = [-Math.sin(f), -Math.cos(f)];
  const girar = ([u, v]) => [u * U[0] + v * V[0], u * U[1] + v * V[1]];
  const aMundo = ([u, v]) => girar([u - m.ancho / 2, v - m.fondo / 2]);
  const aLocal = ([x, y]) => [x * U[0] + y * U[1] + m.ancho / 2, x * V[0] + y * V[1] + m.fondo / 2];

  const contorno = [[0, 0], [m.ancho, 0], [m.ancho, m.fondo], [0, m.fondo]];
  const opciones = LADOS[casa.techo];
  const lados = opciones ? (opciones[casa.caida] ?? opciones.frente) : ['frente'];
  const t = m.inclinacion * RAD;
  const ejes = Object.fromEntries(lados.map((l) => [l, ejesLado(l, m)]));
  const alturaEn = (p) => m.altura + Math.min(...lados.map((l) => ejes[l].d(p))) * Math.tan(t);

  const caras = lados.map((lado) => {
    const e = ejes[lado];
    const poligono = lados.filter((o) => o !== lado).reduce((p, o) => recortar(p, (q) => ejes[o].d(q) - e.d(q)), contorno);
    const [bx, by] = girar(e.baja);
    return {
      id: lado, poligono, ejes: e, inclinacion: m.inclinacion,
      azimut: ((Math.atan2(bx, by) / RAD) + 360) % 360,
      normal: [bx * Math.sin(t), by * Math.sin(t), Math.cos(t)],
      area: area(poligono) / Math.cos(t),
    };
  }).filter((c) => c.poligono.length > 2 && c.area > 0.1);

  // Las cuatro paredes, con el nombre del lado al que miran
  const paredes = ['frente', 'atras', 'izquierda', 'derecha'].map((id) => {
    const [bx, by] = girar(ejesLado(id, m).baja);
    return { id, normal: [bx, by, 0], azimut: ((Math.atan2(bx, by) / RAD) + 360) % 360 };
  });

  return { ...m, contorno, caras, paredes, aMundo, aLocal, alturaEn };
}

export function tamanoPanel(panelW) {
  const W = aNumero(panelW);
  return { ancho: ANCHO_PANEL, largo: Math.min(3, Math.max(0.6, (W > 0 ? W : 550) / (1000 * EFICIENCIA_PANEL * ANCHO_PANEL))) };
}

// Todos los sitios donde cabe un panel completo, en una cuadrícula centrada en cada cara
export function celdasCubierta(modelo, casa, panelW) {
  const { ancho, largo } = tamanoPanel(panelW);
  const [w, l] = casa.posicion === 'horizontal' ? [largo, ancho] : [ancho, largo];
  const celdas = [];

  for (const cara of modelo.caras) {
    const { ejes, poligono } = cara;
    const cos = Math.cos(cara.inclinacion * RAD);
    const h = l * cos;
    const sep = SEPARACION * cos;
    const as = poligono.map(ejes.a);
    const ds = poligono.map(ejes.d);
    const [a0, a1, d0, d1] = [Math.min(...as), Math.max(...as), Math.min(...ds), Math.max(...ds)];
    const columnas = Math.floor((a1 - a0 - 2 * MARGEN + SEPARACION) / (w + SEPARACION));
    const filas = Math.floor((d1 - d0 - 2 * MARGEN + sep) / (h + sep));
    if (columnas < 1 || filas < 1) continue;
    const ia = (a0 + a1 - columnas * (w + SEPARACION) + SEPARACION) / 2;
    const id = (d0 + d1 - filas * (h + sep) + sep) / 2;

    for (let j = 0; j < filas; j++) {
      for (let i = 0; i < columnas; i++) {
        const a = ia + i * (w + SEPARACION);
        const d = id + j * (h + sep);
        const rect = (g) => [[a - g, d - g], [a + w + g, d - g], [a + w + g, d + h + g], [a - g, d + h + g]].map((q) => ejes.local(...q));
        if (!rect(MARGEN - 0.02).every((q) => contiene(poligono, q))) continue; // las caras son convexas
        const alMundo = (q) => {
          const [x, y] = modelo.aMundo(q);
          return [x + cara.normal[0] * ALZADO, y + cara.normal[1] * ALZADO, modelo.alturaEn(q) + cara.normal[2] * ALZADO];
        };
        const esquinas = rect(0).map(alMundo);
        const centro = alMundo(ejes.local(a + w / 2, d + h / 2));
        celdas.push({ id: `${cara.id}:${j}:${i}`, cara: cara.id, fila: j, columna: i, centro, esquinas, normal: cara.normal });
      }
    }
  }
  return celdas;
}

// Las n celdas de mayor energía; si la diferencia es mínima, prefiere filas seguidas
export function mejoresCeldas(celdas, energiaDe, n) {
  const max = Math.max(...celdas.map(energiaDe), 0) || 1;
  const nivel = (c) => Math.round((energiaDe(c) / max) * 50);
  return [...celdas]
    .sort((p, q) => nivel(q) - nivel(p) || p.cara.localeCompare(q.cara) || p.fila - q.fila || p.columna - q.columna)
    .slice(0, Math.max(0, n));
}

// Las celdas que hacen falta para producir `meta` kWh al mes, empezando por las que más rinden
export function celdasParaConsumo(celdas, kwhMesDe, meta) {
  const orden = mejoresCeldas(celdas, kwhMesDe, celdas.length);
  const elegidas = [];
  let suma = 0;
  for (const c of orden) {
    if (suma >= meta - 1e-6) break;
    elegidas.push(c);
    suma += kwhMesDe(c);
  }
  return { elegidas, alcanza: suma >= meta - 1e-6 };
}
