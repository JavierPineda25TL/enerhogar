import { ESTADO_INICIAL } from '../domain/constantes';
import { diasPeriodo, periodoVacio } from '../domain/periodos';
import { CONSERVADOS, mesesHasta } from '../domain/recibosAnteriores';

const ULTIMO = 11; // posición del periodo actual en el historial
// Datos que el recibo y el último periodo del historial comparten
const SINCRONIZADOS = ['kwh', 'dias', 'tipoLectura'];

export function hogarReducer(estado, accion) {
  switch (accion.tipo) {
    case 'ACTUALIZAR_RECIBO': {
      const recibo = { ...estado.recibo, [accion.campo]: accion.valor };
      // El periodo del recibo es también el último periodo del historial
      const historial = SINCRONIZADOS.includes(accion.campo)
        ? estado.historial.map((p, i) => (i === ULTIMO ? { ...p, [accion.campo]: accion.valor } : p))
        : estado.historial;
      return { ...estado, recibo, historial };
    }

    case 'ACTUALIZAR_HISTORIAL': {
      const campo = accion.campo ?? 'kwh';
      const historial = estado.historial.map((p, i) =>
        (i === accion.indice ? { ...p, [campo]: accion.valor } : p));
      const recibo = accion.indice === ULTIMO && SINCRONIZADOS.includes(campo)
        ? { ...estado.recibo, [campo]: accion.valor }
        : estado.recibo;
      return { ...estado, recibo, historial };
    }

    // Guarda el recibo actual y empieza otro: el historial se corre los meses que haya entre los dos
    case 'NUEVO_RECIBO': {
      const meses = mesesHasta(estado.recibo, accion.fechaFin);
      if (meses === null) return estado;
      const dias = diasPeriodo(estado.recibo);
      const cerrado = estado.historial.map((p, i) =>
        (i === ULTIMO && p.dias === '' && dias !== null ? { ...p, dias: String(dias) } : p));
      return {
        ...estado,
        recibosAnteriores: [...estado.recibosAnteriores, estado.recibo],
        recibo: {
          ...ESTADO_INICIAL.recibo,
          ...Object.fromEntries(CONSERVADOS.map((c) => [c, estado.recibo[c]])),
          fechaFin: accion.fechaFin,
        },
        historial: Array.from({ length: 12 }, (_, i) => cerrado[i + meses] ?? periodoVacio()),
      };
    }

    case 'QUITAR_RECIBO_ANTERIOR':
      return { ...estado, recibosAnteriores: estado.recibosAnteriores.filter((_, i) => i !== accion.indice) };

        case 'ACTUALIZAR_PARAMETRO':
      return {
        ...estado,
        parametros: { ...estado.parametros, [accion.campo]: accion.valor },
      };

          case 'AGREGAR_EQUIPO':
      return { ...estado, inventario: [...estado.inventario, accion.equipo] };

    case 'EDITAR_EQUIPO':
      return {
        ...estado,
        inventario: estado.inventario.map((e) =>
          e.id === accion.id ? { ...e, [accion.campo]: accion.valor } : e),
      };

    case 'QUITAR_EQUIPO':
      return { ...estado, inventario: estado.inventario.filter((e) => e.id !== accion.id) };

        case 'ALTERNAR_MEDIDA': {
      const activa = estado.medidasActivas.includes(accion.id);
      return {
        ...estado,
        medidasActivas: activa
          ? estado.medidasActivas.filter((id) => id !== accion.id)
          : [...estado.medidasActivas, accion.id],
      };
    }

    case 'ACTUALIZAR_COSTO_MEDIDA':
      return { ...estado, costosMedidas: { ...estado.costosMedidas, [accion.id]: accion.valor } };

    case 'ACTUALIZAR_META':
      return { ...estado, meta: accion.valor };
    
          case 'ACTUALIZAR_SOLAR':
      return { ...estado, solar: { ...estado.solar, [accion.campo]: accion.valor } };

    // Casa en 3D: ubicación, medidas, cubierta y paneles
    case 'ACTUALIZAR_CASA':
      return { ...estado, casa: { ...estado.casa, ...accion.cambios } };

    case 'ACTUALIZAR_MADUREZ':
      return {
        ...estado,
        madurez: estado.madurez.map((v, i) => (i === accion.indice ? accion.valor : v)),
      };

    // Acciones realizadas (el id se genera fuera del reducer)
    case 'AGREGAR_ACCION':
      return { ...estado, acciones: [...estado.acciones, accion.accion] };

    case 'EDITAR_ACCION':
      return {
        ...estado,
        acciones: estado.acciones.map((a) =>
          (a.id === accion.id ? { ...a, [accion.campo]: accion.valor } : a)),
      };

    case 'QUITAR_ACCION':
      return { ...estado, acciones: estado.acciones.filter((a) => a.id !== accion.id) };

    case 'REINICIAR':
      return ESTADO_INICIAL;

    // Datos importados: ya vienen validados y migrados por importarDatos()
    case 'REEMPLAZAR_ESTADO':
      return accion.estado;

    default:
      return estado;
  }

  
}