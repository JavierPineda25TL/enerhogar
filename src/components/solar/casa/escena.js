import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { posicionSol } from '../../../domain/sol';
import { colorRadiacion } from './colores';

// Escena 3D de la casa. No conoce React: recibe datos ya calculados y avisa de los toques.
// El dominio usa x = oriente, y = norte, z = arriba; Three.js usa y hacia arriba.
const a3 = ([x, y, z]) => new THREE.Vector3(x, z, -y);
const AMBAR = 0xf2a51a;
const TINTA = 0x0d2229;
const CIELO = { noche: new THREE.Color(0x17414e), alba: new THREE.Color(0xf6dfc0), dia: new THREE.Color(0xdcecf1) };
const PETROLEO = 0x0a3440;
// De enero a mayo; de julio a noviembre el sol repite casi los mismos recorridos
const DIAS_21 = [21, 52, 80, 111, 141];

function liberar(grupo) {
  grupo.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) {
      if (m && !m.userData.compartido) { if (!m.map?.userData.compartida) m.map?.dispose(); m.dispose(); }
    }
  });
  grupo.clear();
}

function rotulo(texto, tamano, color = '#0d2229', fondo = null) {
  const lienzo = document.createElement('canvas');
  const c = lienzo.getContext('2d');
  const fuente = '600 56px Geist, system-ui, sans-serif';
  c.font = fuente;
  lienzo.width = Math.ceil(c.measureText(texto).width) + 48;
  lienzo.height = 84;
  c.font = fuente;
  if (fondo) { c.fillStyle = fondo; c.beginPath(); c.roundRect(0, 0, lienzo.width, 84, 24); c.fill(); }
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, lienzo.width / 2, 45);
  const map = new THREE.CanvasTexture(lienzo);
  map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true }));
  s.scale.set((tamano * lienzo.width) / 84, tamano, 1);
  s.renderOrder = 5;
  return s;
}

// Celdas de silicio con sus líneas de contacto
function texturaPanel() {
  const l = document.createElement('canvas');
  l.width = 192; l.height = 384;
  const c = l.getContext('2d');
  c.fillStyle = '#c9d3d6'; c.fillRect(0, 0, 192, 384);
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 12; j++) {
      c.fillStyle = '#0c2b3d';
      c.fillRect(6 + i * 30.2, 6 + j * 31, 29, 29.8);
      c.fillStyle = 'rgb(255 255 255 / .1)';
      c.fillRect(20 + i * 30.2, 6 + j * 31, 1.5, 29.8);
    }
  }
  const t = new THREE.CanvasTexture(l);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.userData.compartida = true;
  return t;
}

const superficie = (puntos, triangulos, uv) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(puntos.flatMap((p) => p.toArray()), 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(triangulos);
  g.computeVertexNormals();
  return g;
};
const abanico = (n) => Array.from({ length: n - 2 }, (_, i) => [0, i + 1, i + 2]).flat();

export function crearEscena(contenedor, { alTocarPanel, alTocarCubierta, alMoverPanel, alMoverSol }) {
  const render = new THREE.WebGLRenderer({ antialias: true });
  render.setPixelRatio(Math.min(2, window.devicePixelRatio));
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  render.domElement.className = 'escena-lienzo';
  contenedor.prepend(render.domElement);

  const escena = new THREE.Scene();
  escena.background = new THREE.Color();
  const camara = new THREE.PerspectiveCamera(38, 1, 0.5, 600);
  const control = new OrbitControls(camara, render.domElement);
  control.maxPolarAngle = Math.PI * 0.49;
  control.enablePan = false;

  const ambiente = new THREE.HemisphereLight(0xeaf4f8, 0xb9b7a6, 1);
  const luz = new THREE.DirectionalLight(0xffffff, 3);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  luz.shadow.bias = -0.0004;
  luz.shadow.normalBias = 0.04;
  escena.add(ambiente, luz, luz.target);

  const grupos = Object.fromEntries(['suelo', 'casa', 'paneles', 'marcos', 'domo', 'arcos', 'rayos', 'angulo'].map((n) => {
    const g = new THREE.Group();
    escena.add(g);
    return [n, g];
  }));
  const sol = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffc23d }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd577, transparent: true, opacity: 0.35, depthWrite: false }));
  sol.add(halo);
  escena.add(sol);
  const fantasma = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x4ad295, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  fantasma.visible = false;
  escena.add(fantasma);
  const texPanel = texturaPanel();

  let datos = null;            // { modelo, celdas, ocupadas }
  let instante = null;         // { sol, superficies, modo, foco }
  let caras = [];              // mallas de la cubierta y de las paredes
  let radio = 18;
  let matRayos = null;
  let puntosDia = [];           // recorrido del día elegido, para arrastrar el sol
  let pendiente = 0;
  let destruida = false;

  const pintar = () => {
    if (pendiente || destruida) return;
    pendiente = requestAnimationFrame(() => {
      pendiente = 0;
      render.render(escena, camara);
    });
  };
  control.addEventListener('change', pintar);

  const lineas = (pares, opciones) => {
    const g = new LineSegmentsGeometry();
    g.setPositions(pares.flatMap((p) => p.toArray()));
    const m = new LineMaterial({ transparent: true, ...opciones });
    m.resolution.set(contenedor.clientWidth || 1, contenedor.clientHeight || 1);
    const l = new LineSegments2(g, m);
    l.computeLineDistances();
    return l;
  };

  // ===== Casa =====
  function dibujarCasa(modelo) {
    liberar(grupos.casa);
    liberar(grupos.suelo);
    caras = [];
    const { ancho, fondo, altura, aMundo, alturaEn } = modelo;
    const en = (q, z = alturaEn(q)) => { const [x, y] = aMundo(q); return a3([x, y, z]); };
    const agregar = (malla, id, color) => {
      malla.castShadow = true;
      malla.receiveShadow = true;
      malla.userData = { id, color };
      grupos.casa.add(malla);
      caras.push(malla);
    };

    for (const c of modelo.caras) {
      const geo = superficie(c.poligono.map((q) => en(q)), abanico(c.poligono.length));
      agregar(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 })), c.id, modelo.inclinacion > 0 ? 0xb8654a : 0xc6cbc9);
    }
    // Cada pared sube hasta la cubierta; el punto medio dibuja la cumbrera
    const lados = {
      frente: [[0, 0], [ancho / 2, 0], [ancho, 0]], derecha: [[ancho, 0], [ancho, fondo / 2], [ancho, fondo]],
      atras: [[ancho, fondo], [ancho / 2, fondo], [0, fondo]], izquierda: [[0, fondo], [0, fondo / 2], [0, 0]],
    };
    for (const [id, base] of Object.entries(lados)) {
      const p = [...base.map((q) => en(q, 0)), ...base.toReversed().map((q) => en(q))];
      agregar(new THREE.Mesh(superficie(p, [0, 1, 4, 0, 4, 5, 1, 2, 3, 1, 3, 4]),
        new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95 })), `pared-${id}`, 0xf3efe6);
    }
    const bordes = [];
    for (const m of caras) {
      const e = new THREE.EdgesGeometry(m.geometry, 1).attributes.position;
      for (let i = 0; i < e.count; i++) bordes.push(new THREE.Vector3().fromBufferAttribute(e, i));
    }
    grupos.casa.add(lineas(bordes, { color: TINTA, linewidth: 1, opacity: 0.35 }));

    // Puerta y ventanas marcan cuál es el frente
    const hueco = (u, w, z0, z1, color) => {
      const q = [[u - w / 2, z0], [u + w / 2, z0], [u + w / 2, z1], [u - w / 2, z1]].map(([a, z]) => en([a, -0.03], z));
      const m = new THREE.Mesh(superficie(q, abanico(4)), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.5 }));
      m.receiveShadow = true;
      grupos.casa.add(m);
    };
    const alto = Math.min(2.1, altura - 0.2);
    hueco(ancho / 2, 1, 0, alto, 0x6b4a35);
    for (const u of [ancho * 0.2, ancho * 0.8]) hueco(u, Math.min(1.5, ancho * 0.22), alto * 0.42, alto, 0x35606e);

    // Suelo, rumbos y letrero del frente
    radio = Math.max(13, Math.hypot(ancho, fondo) * 0.95);
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(radio, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc9d3c4, roughness: 1 }));
    suelo.position.y = -0.03;
    suelo.receiveShadow = true;
    grupos.suelo.add(suelo);
    const marcas = [];
    for (let g = 0; g < 360; g += 15) {
      const v = new THREE.Vector3(Math.sin((g * Math.PI) / 180), 0, -Math.cos((g * Math.PI) / 180));
      marcas.push(v.clone().multiplyScalar(radio * (g % 90 ? 0.97 : 0.93)), v.multiplyScalar(radio));
    }
    grupos.suelo.add(lineas(marcas, { color: PETROLEO, linewidth: 1.5, opacity: 0.6 }));
    for (let g = 30; g < 360; g += 30) {
      if (g % 90 === 0) continue;
      const r = rotulo(`${g}°`, radio * 0.045, '#53666d');
      r.position.set(Math.sin((g * Math.PI) / 180) * radio * 1.05, 0.2, -Math.cos((g * Math.PI) / 180) * radio * 1.05);
      grupos.suelo.add(r);
    }
    for (const [t, x, z] of [['N', 0, -1], ['S', 0, 1], ['Oriente', 1, 0], ['Occidente', -1, 0]]) {
      const r = rotulo(t, radio * 0.085, '#ffffff', '#0a3440');
      r.position.set(x * radio * 1.08, 0.6, z * radio * 1.08);
      grupos.suelo.add(r);
    }
    const letrero = rotulo('Frente', radio * 0.06, '#0d2229', '#ffffffcc');
    letrero.position.copy(en([ancho / 2, -Math.min(2.5, radio * 0.12)], 0.4));
    grupos.suelo.add(letrero);

    sol.scale.setScalar(radio * 0.05);
    const c = luz.shadow.camera;
    Object.assign(c, { left: -radio, right: radio, top: radio, bottom: -radio, near: 1, far: radio * 5 });
    c.updateProjectionMatrix();
    control.minDistance = radio * 0.7;
    control.maxDistance = radio * 5;
    control.target.set(0, radio * 0.2, 0);
  }

  function geometriaPanel(celda, sube = 0) {
    const n = a3(celda.normal);
    const p = celda.esquinas.map((e) => a3(e).addScaledVector(n, sube));
    // La textura va a lo largo del lado mayor
    const tumbado = p[0].distanceTo(p[1]) > p[1].distanceTo(p[2]);
    return superficie(p, abanico(4), tumbado ? [0, 0, 0, 1, 1, 1, 1, 0] : [0, 0, 1, 0, 1, 1, 0, 1]);
  }

  function dibujarPaneles({ celdas, ocupadas }) {
    liberar(grupos.paneles);
    liberar(grupos.marcos);
    const bordes = [];
    for (const celda of celdas) {
      if (!ocupadas.has(celda.id)) continue;
      const m = new THREE.Mesh(geometriaPanel(celda), new THREE.MeshStandardMaterial({ map: texPanel, roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide }));
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData = { celda };
      grupos.paneles.add(m);
      const e = celda.esquinas.map((q) => a3(q).addScaledVector(a3(celda.normal), 0.02));
      e.forEach((q, i) => bordes.push(q, e[(i + 1) % 4]));
    }
    if (bordes.length > 0) grupos.marcos.add(lineas(bordes, { color: PETROLEO, linewidth: 1.5 }));
  }

  // ===== Sol =====
  // Domo: el recorrido del día 21 de cada mes y, cruzándolos, dónde está el sol a cada hora
  // en punto durante el año (la figura en ocho)
  function dibujarDomo(lugar) {
    liberar(grupos.domo);
    const enlazar = (puntos) => puntos.flatMap((s, i) => {
      const previo = puntos[i - 1];
      return previo && previo[2] >= 0 && s[2] >= 0 ? [a3(previo).multiplyScalar(radio), a3(s).multiplyScalar(radio)] : [];
    });
    const horas = Array.from({ length: 113 }, (_, i) => 5 + i / 8);
    const recorrido = (dia) => enlazar(horas.map((h) => posicionSol(dia, h, lugar)));
    const meses = DIAS_21.flatMap(recorrido);
    grupos.domo.add(lineas(meses, { color: PETROLEO, linewidth: 1, opacity: 0.3 }));
    for (const [dia, nombre] of [[172, 'Junio'], [355, 'Diciembre']]) {
      const p = recorrido(dia);
      grupos.domo.add(lineas(p, { color: PETROLEO, linewidth: 2, opacity: 0.55 }));
      const r = rotulo(nombre, radio * 0.05, '#0d2229', '#ffffffb0');
      r.position.copy(a3(posicionSol(dia, 10.4, lugar))).multiplyScalar(radio * 1.03);
      grupos.domo.add(r);
    }
    const dias = Array.from({ length: 74 }, (_, i) => 1 + i * 5);
    const horarias = [];
    for (let h = 6; h <= 18; h++) {
      horarias.push(...enlazar(dias.map((d) => posicionSol(d, h, lugar))));
      const s = posicionSol(172, h, lugar);
      if (s[2] < 0.03) continue;
      const r = rotulo(String(h % 12 || 12), radio * 0.05);
      r.position.copy(a3(s)).multiplyScalar(radio * 1.06);
      grupos.domo.add(r);
    }
    grupos.domo.add(lineas(horarias, { color: 0xc96a10, linewidth: 1, opacity: 0.45 }));
  }

  function dibujarDia({ dia, lugar }) {
    liberar(grupos.arcos);
    const pares = [];
    let previo = null;
    puntosDia = [];
    for (let h = 5; h <= 19.01; h += 0.125) {
      const s = posicionSol(dia, h, lugar);
      const p = s[2] >= 0 ? a3(s).multiplyScalar(radio) : null;
      if (p) puntosDia.push({ hora: h, p });
      if (p && previo) pares.push(previo, p);
      previo = p;
    }
    grupos.arcos.add(lineas(pares, { color: AMBAR, linewidth: 4 }));
  }

  // Puntos donde se dibuja la llegada de los rayos a una superficie de la casa
  function blancos(id) {
    const { modelo } = datos;
    const mundo = (q, z) => { const [x, y] = modelo.aMundo(q); return a3([x, y, z]); };
    if (id.startsWith('pared-')) {
      const { ancho: A, fondo: F, altura } = modelo;
      const [p, q] = { frente: [[0, 0], [A, 0]], atras: [[0, F], [A, F]], izquierda: [[0, 0], [0, F]], derecha: [[A, 0], [A, F]] }[id.slice(6)];
      return [0.2, 0.5, 0.8].map((t) => mundo([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])], altura * 0.55));
    }
    const suyos = datos.celdas.filter((c) => c.cara === id && datos.ocupadas.has(c.id));
    if (suyos.length > 0) {
      const salto = Math.ceil(suyos.length / 8);
      return suyos.filter((_, i) => i % salto === 0).map((c) => a3(c.centro));
    }
    const { poligono } = modelo.caras.find((c) => c.id === id);
    const n = poligono.length;
    const centro = [0, 1].map((k) => poligono.reduce((s, q) => s + q[k], 0) / n);
    return [centro, ...poligono.map((q) => q.map((v, k) => centro[k] + (v - centro[k]) * 0.6))].map((q) => mundo(q, modelo.alturaEn(q)));
  }

  function dibujarRayos() {
    liberar(grupos.rayos);
    liberar(grupos.angulo);
    matRayos = null;
    const { sol: s, superficies, foco } = instante;
    if (s[2] <= 0.01) return;
    const dir = a3(s);
    const largo = radio * 0.42;
    const tramos = [];
    const puntas = [];
    for (const f of superficies) {
      if (f.aprovecha <= 0.01) continue;
      for (const p of blancos(f.id)) {
        // Más juntos y largos cuanto más de frente pegan
        tramos.push(p.clone().addScaledVector(dir, largo * (0.55 + 0.45 * f.aprovecha)), p.clone().addScaledVector(dir, radio * 0.03));
        puntas.push(p);
      }
    }
    if (tramos.length > 0) {
      const l = lineas(tramos, { color: AMBAR, linewidth: 2.5, dashed: true, dashSize: radio * 0.05, gapSize: radio * 0.022 });
      matRayos = l.material;
      grupos.rayos.add(l);
      const cono = new THREE.InstancedMesh(new THREE.ConeGeometry(radio * 0.011, radio * 0.035, 10).translate(0, -radio * 0.0175, 0), new THREE.MeshBasicMaterial({ color: AMBAR }), puntas.length);
      const giro = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
      puntas.forEach((p, i) => cono.setMatrixAt(i, new THREE.Matrix4().compose(p, giro, new THREE.Vector3(1, 1, 1))));
      grupos.rayos.add(cono);
    }

    // Ángulo entre el rayo y la perpendicular de la superficie elegida
    const f = superficies.find((x) => x.id === foco);
    if (!f || f.aprovecha <= 0.01) return;
    const lista = blancos(f.id);
    const base = lista[f.id.startsWith('pared-') ? 1 : Math.floor((lista.length - 1) / 2)];
    const n = a3(f.normal);
    const r = radio * 0.2;
    grupos.angulo.add(lineas([base, base.clone().addScaledVector(n, r * 1.5)], { color: PETROLEO, linewidth: 2.5, depthTest: false }));
    grupos.angulo.add(lineas([base, base.clone().addScaledVector(dir, largo)], { color: 0xd97a06, linewidth: 4, depthTest: false }));
    const arco = [];
    const punto = (t) => base.clone().addScaledVector(n.clone().lerp(dir, t).normalize(), r);
    for (let i = 0; i < 16; i++) arco.push(punto(i / 16), punto((i + 1) / 16));
    grupos.angulo.add(lineas(arco, { color: PETROLEO, linewidth: 2, depthTest: false }));
    const t = rotulo(`${Math.round(f.angulo)}°`, radio * 0.075, '#ffffff', '#0a3440');
    t.position.copy(base).addScaledVector(n.clone().lerp(dir, 0.5).normalize(), r * 1.35);
    grupos.angulo.add(t);
  }

  function iluminar() {
    const { sol: s, superficies, modo } = instante;
    const dir = a3(s);
    const alto = s[2];
    const dia = THREE.MathUtils.smoothstep(alto, -0.12, 0.35);
    escena.background.copy(CIELO.noche).lerp(CIELO.alba, Math.min(1, dia * 2)).lerp(CIELO.dia, Math.max(0, dia * 2 - 1));
    sol.position.copy(dir).multiplyScalar(radio);
    sol.visible = alto > -0.02;
    luz.position.copy(dir).multiplyScalar(radio * 2);
    luz.intensity = 3.2 * THREE.MathUtils.smoothstep(alto, 0, 0.3);
    luz.color.set(0xffb066).lerp(new THREE.Color(0xfff6e6), THREE.MathUtils.smoothstep(alto, 0.05, 0.5));
    ambiente.intensity = 0.55 + 1.1 * dia;

    // En «Radiación» cada superficie toma el color de lo que recibe, sin luces ni sombras encima
    const plano = modo === 'radiacion';
    const recibe = Object.fromEntries(superficies.map((f) => [f.id, colorRadiacion(f.recibe)]));
    const tenir = (malla, id, color, map) => {
      const m = malla.material;
      m.color.set(plano ? 0x000000 : color);
      m.emissive.set(plano ? recibe[id] : 0x000000);
      if (m.map !== (plano ? null : map)) { m.map = plano ? null : map; m.needsUpdate = true; }
      m.roughness = plano ? 1 : m.userData.roughness ?? (m.userData.roughness = m.roughness);
    };
    caras.forEach((m) => tenir(m, m.userData.id, m.userData.color, null));
    grupos.paneles.children.forEach((m) => tenir(m, m.userData.celda.cara, 0xffffff, texPanel));
  }

  // ===== Toques: colocar, quitar y mover paneles =====
  const rayo = new THREE.Raycaster();
  let toque = null;
  const apuntar = (e) => {
    const r = render.domElement.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camara);
  };
  const panelBajo = () => {
    const [h] = rayo.intersectObjects([...grupos.paneles.children, ...caras], false);
    return h?.object.userData.celda ?? null;
  };
  const libreBajo = (ignorar) => {
    const [h] = rayo.intersectObjects(caras, false);
    if (!h || h.object.userData.id.startsWith('pared-')) return null;
    let mejor = null;
    for (const c of datos.celdas) {
      if (c.cara !== h.object.userData.id || (datos.ocupadas.has(c.id) && c.id !== ignorar)) continue;
      const d = a3(c.centro).distanceTo(h.point);
      if (d < (mejor?.d ?? 1.6)) mejor = { c, d };
    }
    return mejor?.c ?? null;
  };
  // El sol se arrastra por su recorrido: se busca la hora más cercana al puntero en pantalla
  const enPantalla = (p, r) => {
    const v = p.clone().project(camara);
    return [((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top];
  };
  const cercaDelSol = (e) => {
    if (!sol.visible) return false;
    const [x, y] = enPantalla(sol.position, render.domElement.getBoundingClientRect());
    return Math.hypot(e.clientX - x, e.clientY - y) < 26;
  };
  const horaBajo = (e) => {
    const r = render.domElement.getBoundingClientRect();
    return puntosDia.reduce((m, q) => {
      const [x, y] = enPantalla(q.p, r);
      const d = Math.hypot(e.clientX - x, e.clientY - y);
      return d < m.d ? { d, hora: q.hora } : m;
    }, { d: Infinity }).hora;
  };
  const mostrarFantasma = (celda) => {
    if (!celda && !fantasma.visible) return;
    fantasma.visible = Boolean(celda);
    if (celda) {
      fantasma.geometry.dispose();
      fantasma.geometry = geometriaPanel(celda, 0.06);
    }
    pintar();
  };
  const el = render.domElement;
  const alBajar = (e) => {
    if (!e.isPrimary) { toque = null; control.enabled = true; mostrarFantasma(null); return; }
    if (cercaDelSol(e)) {
      toque = { sol: true };
      control.enabled = false;
      el.setPointerCapture(e.pointerId);
      return;
    }
    apuntar(e);
    const panel = panelBajo();
    toque = { x: e.clientX, y: e.clientY, panel, movido: false, destino: null };
    // Con un panel bajo el dedo se mueve el panel, no la cámara
    if (panel) { control.enabled = false; el.setPointerCapture(e.pointerId); }
  };
  const alMover = (e) => {
    if (!datos || !e.isPrimary) return;
    if (toque?.sol) { alMoverSol(horaBajo(e)); return; }
    if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 6) toque.movido = true;
    if (!toque && e.pointerType !== 'mouse') return;
    if (toque && !(toque.panel && toque.movido)) { if (toque.movido) mostrarFantasma(null); return; }
    apuntar(e);
    if (toque) {
      toque.destino = libreBajo(toque.panel.id);
      mostrarFantasma(toque.destino);
    } else if (cercaDelSol(e)) {
      el.style.cursor = 'ew-resize';
      mostrarFantasma(null);
    } else {
      const panel = panelBajo();
      const libre = panel ? null : libreBajo();
      el.style.cursor = panel || libre ? 'pointer' : 'grab';
      mostrarFantasma(libre);
    }
  };
  const alSubir = (e) => {
    control.enabled = true;
    const t = toque;
    toque = null;
    if (!t || t.sol || !datos || e.type === 'pointercancel') { mostrarFantasma(null); return; }
    mostrarFantasma(null);
    if (!t.movido) {
      apuntar(e);
      if (t.panel) alTocarPanel(t.panel.id);
      else { const c = libreBajo(); if (c) alTocarCubierta(c.id); }
    } else if (t.panel && t.destino && t.destino.id !== t.panel.id) alMoverPanel(t.panel.id, t.destino.id);
  };
  const alSalir = () => { if (!toque) mostrarFantasma(null); };
  // En captura: decide si el gesto es de la cámara antes de que OrbitControls lo reciba
  el.addEventListener('pointerdown', alBajar, true);
  el.addEventListener('pointermove', alMover);
  el.addEventListener('pointerup', alSubir);
  el.addEventListener('pointercancel', alSubir);
  el.addEventListener('pointerleave', alSalir);

  function encuadrar(vista = 'general') {
    const { frente } = datos.modelo;
    // Desde el frente y un poco de lado, para ver fachada y cubierta
    const g = ((frente + 35) * Math.PI) / 180;
    const lejos = radio * 3.3 * Math.max(1, 1.25 / camara.aspect);
    const [x, y, z] = vista === 'arriba' ? [0, 1, 0.001] : [Math.sin(g) * 0.84, 0.54, -Math.cos(g) * 0.84];
    camara.position.set(x, y, z).multiplyScalar(lejos).add(control.target);
    control.update();
    pintar();
  }

  const medir = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = contenedor;
    if (w === 0 || h === 0) return;
    const primera = render.domElement.width <= 1 || !camara.userData.lista;
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    escena.traverse((o) => o.material?.isLineMaterial && o.material.resolution.set(w, h));
    if (primera && datos) { camara.userData.lista = true; encuadrar(); }
    pintar();
  });

  return {
    ponerCasa(nuevos) {
      const cambio = datos?.modelo !== nuevos.modelo;
      const primera = !datos;
      datos = nuevos;
      if (cambio) dibujarCasa(nuevos.modelo);
      dibujarPaneles(nuevos);
      if (primera) medir.observe(contenedor);
      // Al cambiar el techo llega primero la casa y luego sus superficies: se espera a que coincidan
      const ids = new Set(caras.map((m) => m.userData.id));
      if (instante?.superficies.length === ids.size && instante.superficies.every((f) => ids.has(f.id))) { iluminar(); dibujarRayos(); }
      pintar();
    },
    ponerLugar(lugar) { dibujarDomo(lugar); pintar(); },
    ponerDia(d) { dibujarDia(d); pintar(); },
    ponerInstante(i) { instante = i; iluminar(); dibujarRayos(); pintar(); },
    avanzarRayos(d) { if (matRayos) { matRayos.dashOffset += d * radio; pintar(); } },
    encuadrar,
    destruir() {
      destruida = true;
      cancelAnimationFrame(pendiente);
      medir.disconnect();
      control.dispose();
      Object.values(grupos).forEach(liberar);
      texPanel.dispose();
      render.dispose();
      el.remove();
    },
  };
}
