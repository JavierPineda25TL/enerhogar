import { useHogar } from '../../hooks/useHogar';
import { ESTRATOS, TIPOS_USUARIO, opcionesSubsistencia } from '../../domain/constantes';
import { LECTURAS } from '../../domain/periodos';
import { HISTORIAL_EJEMPLO, impreso } from '../../domain/reciboEjemplo';
import { buscarCampo } from '../recibo/campos';
import { CampoFecha, CampoNumero, CampoSelect } from '../ui/Campos';

const Muestra = ({ children }) => <>En el ejemplo: <b>{children}</b></>;

const FECHAS = { fechaInicio: 'Fecha de inicio del periodo', fechaFin: 'Fecha de fin del periodo' };

const LISTAS = {
  estrato: { etiqueta: 'Estrato', opciones: () => ESTRATOS, muestra: 'Estrato 2' },
  tipoUsuario: { etiqueta: 'Tipo de usuario', opciones: () => TIPOS_USUARIO, vacio: 'Sin indicar', muestra: 'Resid. (residencial), o sea hogar' },
  tipoLectura: { etiqueta: 'Tipo de lectura', opciones: () => LECTURAS, vacio: 'Sin indicar', muestra: 'sin novedad, lectura real' },
  cs: { etiqueta: 'Consumo de subsistencia', opciones: opcionesSubsistencia, vacio: null, muestra: '173 kWh', ancho: true },
};

// El mismo campo de «Mi recibo», con el valor del ejemplo debajo. Lo que se escribe va al recibo del usuario.
export function CampoGuia({ campo }) {
  const { estado, dispatch } = useHogar();
  const comun = {
    id: `guia-${campo}`,
    valor: estado.recibo[campo],
    onCambio: (valor) => dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo, valor }),
  };

  const lista = LISTAS[campo];
  if (lista) {
    return (
      <CampoSelect {...comun} etiqueta={lista.etiqueta} opciones={lista.opciones(estado.parametros)}
        {...('vacio' in lista && { vacio: lista.vacio })} ancho={lista.ancho} ayuda={<Muestra>{lista.muestra}</Muestra>} />
    );
  }

  const muestra = <Muestra>{impreso(campo) || 'vacío'}</Muestra>;
  if (FECHAS[campo]) return <CampoFecha {...comun} etiqueta={FECHAS[campo]} ayuda={muestra} />;
  if (campo === 'dias') return <CampoNumero {...comun} etiqueta="Días facturados" unidad="días" termino="dias" ayuda={muestra} />;

  const c = buscarCampo(campo);
  return c.tipo === 'fecha'
    ? <CampoFecha {...comun} etiqueta={c.etiqueta} ayuda={muestra} />
    : <CampoNumero {...comun} etiqueta={c.etiqueta} unidad={c.unidad} termino={c.termino} signo={c.signo} ayuda={muestra} />;
}

const PRIMERO = 11 - HISTORIAL_EJEMPLO.length; // el 11 es el periodo actual

export function CamposHistorial({ etiquetas }) {
  const { estado, dispatch } = useHogar();
  return HISTORIAL_EJEMPLO.map((kwh, i) => {
    const indice = PRIMERO + i;
    return (
      <CampoNumero key={indice} id={`guia-hist-${i}`} etiqueta={`Barra ${i + 1}: ${etiquetas[indice]}`} unidad="kWh"
        valor={estado.historial[indice].kwh} ayuda={<Muestra>{kwh}</Muestra>}
        onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_HISTORIAL', indice, campo: 'kwh', valor })} />
    );
  });
}
