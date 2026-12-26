import { ESTADO_INICIAL } from '../domain/constantes';
import { periodoVacio } from '../domain/periodos';
import { CASA_INICIAL } from '../domain/cubierta';

// Funciones puras para guardar, migrar, exportar e importar el estado.
export const CLAVE = 'mi-recibo-de-luz';
export const VERSION_ESQUEMA = 2;

const esObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const texto = (v) => (v === null || v === undefined ? '' : String(v));

// Versión 1: arreglo de 12 textos con los kWh. Versión 2: arreglo de objetos.
export function migrarHistorial(historial) {
  const lista = Array.isArray(historial) ? historial : [];
  return Array.from({ length: 12 }, (_, i) => {
    const v = lista[i];
    if (esObjeto(v)) {
      return {
        ...periodoVacio(),
        kwh: texto(v.kwh),
        dias: texto(v.dias),
        tipoLectura: texto(v.tipoLectura),
        nota: texto(v.nota),
        motivos: Array.isArray(v.motivos) ? v.motivos.map(String) : [],
      };
    }
    return { ...periodoVacio(), kwh: texto(v) };
  });
}

// Versión 1 guardaba los kWh de subsistencia; ahora se guarda 'baja' o 'alta'
const SUBSISTENCIA_ANTIGUA = { 173: 'baja', 130: 'alta' };

function migrarRecibo(recibo) {
  const r = { ...ESTADO_INICIAL.recibo, ...(esObjeto(recibo) ? recibo : {}) };
  if (SUBSISTENCIA_ANTIGUA[r.cs]) r.cs = SUBSISTENCIA_ANTIGUA[r.cs];
  return r;
}

// La casa 3D dibuja lo que recibe: lo que no tenga la forma esperada se descarta
function migrarCasa(casa) {
  if (!esObjeto(casa)) return CASA_INICIAL;
  const textos = Object.fromEntries(Object.entries(CASA_INICIAL)
    .filter(([, v]) => typeof v === 'string')
    .map(([k, v]) => [k, casa[k] === undefined ? v : texto(casa[k])]));
  const u = casa.ubicacion;
  const valida = Array.isArray(u) && u.length === 2 && u.every(Number.isFinite) && Math.abs(u[0]) < 60 && Math.abs(u[1]) <= 180;
  return {
    ...textos,
    ubicacion: valida ? u : null,
    paneles: Array.isArray(casa.paneles) ? casa.paneles.filter((p) => typeof p === 'string') : [],
  };
}

// Completa lo que falte con el estado inicial y convierte formatos antiguos
export function migrarEstado(guardado) {
  if (!esObjeto(guardado)) return ESTADO_INICIAL;
  const g = guardado;
  return {
    ...ESTADO_INICIAL,
    ...g,
    recibo: migrarRecibo(g.recibo),
    parametros: { ...ESTADO_INICIAL.parametros, ...(esObjeto(g.parametros) ? g.parametros : {}) },
    solar: { ...ESTADO_INICIAL.solar, ...(esObjeto(g.solar) ? g.solar : {}) },
    casa: migrarCasa(g.casa),
    historial: migrarHistorial(g.historial),
    recibosAnteriores: Array.isArray(g.recibosAnteriores) ? g.recibosAnteriores.filter(esObjeto).map(migrarRecibo) : [],
    inventario: Array.isArray(g.inventario) ? g.inventario : [],
    medidasActivas: Array.isArray(g.medidasActivas) ? g.medidasActivas : [],
    costosMedidas: esObjeto(g.costosMedidas) ? g.costosMedidas : {},
    madurez: Array.isArray(g.madurez) && g.madurez.length === 6 ? g.madurez : ESTADO_INICIAL.madurez,
    acciones: Array.isArray(g.acciones) ? g.acciones.filter((a) => esObjeto(a) && a.id) : [],
  };
}

// ===== Exportar e importar mis datos =====
export const ESQUEMA = 'enerhogar';
// Archivos exportados con el nombre anterior de la app siguen siendo válidos
const ESQUEMAS_ACEPTADOS = [ESQUEMA, 'lupa-energetica'];

export function exportarDatos(estado, fecha = new Date().toISOString()) {
  return JSON.stringify({ esquema: ESQUEMA, version: VERSION_ESQUEMA, exportado: fecha, estado }, null, 2);
}

// Valida un archivo exportado y lo migra. No toca el estado actual:
// devuelve { ok: true, estado } o { ok: false, error } para que la interfaz decida.
export function importarDatos(texto) {
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { ok: false, error: 'El archivo no es un JSON válido.' };
  }
  if (!esObjeto(datos)) return { ok: false, error: 'El archivo no tiene datos de EnerHogar.' };

  // Archivo exportado por la app, o el estado guardado directamente
  const estado = ESQUEMAS_ACEPTADOS.includes(datos.esquema) ? datos.estado : datos;
  if (ESQUEMAS_ACEPTADOS.includes(datos.esquema) && Number(datos.version) > VERSION_ESQUEMA) {
    return { ok: false, error: 'El archivo es de una versión más nueva de la app.' };
  }
  if (!esObjeto(estado) || (!esObjeto(estado.recibo) && !Array.isArray(estado.historial))) {
    return { ok: false, error: 'El archivo no tiene datos de EnerHogar.' };
  }
  return { ok: true, estado: migrarEstado(estado) };
}

// Lee el texto guardado en localStorage; si está dañado, arranca vacío
export function cargarEstado(textoGuardado) {
  try {
    return migrarEstado(JSON.parse(textoGuardado));
  } catch {
    return ESTADO_INICIAL;
  }
}
