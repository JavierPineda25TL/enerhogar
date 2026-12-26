// Lectura del mapa de Valledupar (public/mapa): calles y direcciones.
// Metros desde el origen del mapa: x al oriente, y al norte.

// Los puntos vienen en decímetros y cada uno como diferencia con el anterior
export function leerPuntos(datos, desde = 0) {
  const puntos = [];
  let x = 0;
  let y = 0;
  for (let i = desde; i < datos.length; i += 2) {
    x += datos[i];
    y += datos[i + 1];
    puntos.push([x / 10, y / 10]);
  }
  return puntos;
}

export const leerVia = (nombres) => ([nombre, principal, ...resto]) => {
  const puntos = leerPuntos(resto);
  const xs = puntos.map((p) => p[0]);
  const ys = puntos.map((p) => p[1]);
  return {
    nombre: nombres[nombre] ?? null, principal: principal === 1, puntos,
    caja: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
  };
};

// Latitud y longitud con dos decimales (cerca de 1 km): para el sol sobra, y no señala la casa
export function aUbicacion([x, y], [lon0, lat0]) {
  const lat = lat0 + y / 110607;
  const lon = lon0 + x / (111320 * Math.cos((lat0 * Math.PI) / 180));
  return [Number(lat.toFixed(2)), Number(lon.toFixed(2))];
}

// Rumbo desde un punto hacia la calle más cercana: hacia allá suele mirar la fachada
// Si se conoce la calle de la dirección, en una esquina se prefiere esa.
export function frenteHaciaCalle([x, y], vias, calle = null) {
  if (calle) {
    const suya = vias.filter((v) => v.nombre && normalizarDireccion(v.nombre).via === compacto(calle));
    const frente = suya.length > 0 ? frenteHaciaCalle([x, y], suya) : null;
    if (frente) return frente;
  }
  let mejor = { d: 60 };
  for (const v of vias) {
    const [x0, y0, x1, y1] = v.caja;
    if (x < x0 - mejor.d || x > x1 + mejor.d || y < y0 - mejor.d || y > y1 + mejor.d) continue;
    v.puntos.slice(1).forEach(([bx, by], i) => {
      const [ax, ay] = v.puntos[i];
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      const [ex, ey] = [ax + t * dx - x, ay + t * dy - y];
      const d = Math.hypot(ex, ey);
      if (d < mejor.d && d > 0.5) mejor = { d, via: v, azimut: Math.round((Math.atan2(ex, ey) * 180) / Math.PI + 360) % 360 };
    });
  }
  return mejor.via ? { azimut: mejor.azimut, calle: mejor.via.nombre } : null;
}

// ===== Direcciones =====
const TIPOS = [
  [/^(CALLE|CLL|CL|C)$/, 'CL'], [/^(CARRERA|CRA|CRR|KRA|CR|KR|K)$/, 'KR'], [/^(DIAGONAL|DIAG|DG)$/, 'DG'],
  [/^(TRANSVERSAL|TRANSV|TRV|TV)$/, 'TV'], [/^(AVENIDA|AV)$/, 'AV'], [/^(MANZANA|MZA|MZ)$/, 'MZ'], [/^(CASA|CA)$/, 'CA'],
];

const SOLO_AL_INICIO = 5; // en "Calle 9 C" la C es parte del número, no otra calle

// "Cra. 19 # 9B-30" → { via: 'KR19', placa: '9B30' }
export function normalizarDireccion(texto) {
  const partes = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
    .replace(/\b(NUMERO|NRO|NO|N°|Nº)(?=[\s.]*\d)/, '#').replace(/N[°º]/, '#')
    .split('#')
    .map((p) => p.replace(/([A-Z])(?=\d)/g, '$1 ').replace(/[^A-Z0-9]+/g, ' ').trim().split(' ')
      .map((t, i) => TIPOS.slice(i === 0 ? 0 : SOLO_AL_INICIO).find(([r]) => r.test(t))?.[1] ?? t).join(''));
  return { via: partes[0], placa: partes.length > 1 ? partes.slice(1).join('') : null };
}

const compacto = (t) => t.replace(/\s+/g, '');

export function buscarDireccion(calles, texto, limite = 6) {
  const { via, placa } = normalizarDireccion(texto);
  if (via.length < 3) return [];
  const exactas = [];
  const parecidas = [];
  for (const [calle, datos] of Object.entries(calles)) {
    const c = compacto(calle);
    if (placa !== null ? c !== via : !(via.startsWith(c) || c.startsWith(via))) continue;
    const resto = placa ?? (via.startsWith(c) ? via.slice(c.length) : '');
    for (let i = 0; i < datos.length; i += 3) {
      const n = compacto(datos[i]);
      if (!n.startsWith(resto)) continue;
      const r = { calle, placa: datos[i], punto: [datos[i + 1] / 10, datos[i + 2] / 10] };
      if (resto !== '' && n === resto) exactas.push(r);
      else if (parecidas.length < 200) parecidas.push(r);
    }
  }
  const largo = (r) => r.calle.length + r.placa.length;
  parecidas.sort((a, b) => largo(a) - largo(b) || `${a.calle} ${a.placa}`.localeCompare(`${b.calle} ${b.placa}`, 'es', { numeric: true }));
  return [...exactas, ...parecidas].slice(0, limite);
}

const NOMBRE_VIA = { CL: 'Calle', KR: 'Carrera', DG: 'Diagonal', TV: 'Transversal', AV: 'Avenida', AC: 'Avenida Calle', AK: 'Avenida Carrera', MZ: 'Manzana', CA: 'Casa' };
export function direccionLegible({ calle, placa }) {
  const [tipo, ...resto] = calle.split(' ');
  return `${NOMBRE_VIA[tipo] ?? tipo} ${resto.join(' ')} # ${placa.replace(/ (\S+)$/, '-$1')}`;
}
