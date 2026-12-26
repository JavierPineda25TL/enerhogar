import { useHogar } from '../../hooks/useHogar';
import { CampoNumero, CampoSelect, CampoFecha, CampoTexto } from '../ui/Campos';
import { ESTRATOS, TIPOS_USUARIO, opcionesSubsistencia } from '../../domain/constantes';
import { LECTURAS, diasEntre } from '../../domain/periodos';
import { formatoNumero } from '../../domain/utilidades';
import { TusDatos } from './TusDatos';
import { NuevoRecibo } from './NuevoRecibo';
import { PRIVACIDAD } from '../../domain/limites';

const CAMPOS_CONSUMO = [
  { campo: 'kwh', etiqueta: 'Consumo del periodo', unidad: 'kWh', termino: 'kwh', ayuda: 'Aparece como «consumo» o «energía activa»' },
  { campo: 'cu', etiqueta: 'Costo unitario (CU)', unidad: '$/kWh', termino: 'cu', ayuda: 'Valor en pesos del kWh antes de subsidios' },
];

const CAMPOS_HOGAR = [
  { campo: 'personas', etiqueta: 'Personas en el hogar', unidad: '' },
  { campo: 'area', etiqueta: 'Área de la vivienda', unidad: 'm²' },
  { campo: 'ingreso', etiqueta: 'Ingreso mensual del hogar', unidad: '$', ayuda: 'Opcional: para medir la asequibilidad' },
];

const CAMPOS_VALORES = [
  { campo: 'totalPagar', etiqueta: 'Total a pagar del recibo', termino: 'otros-conceptos', ayuda: 'El valor final que pagas' },
  { campo: 'valorEnergia', etiqueta: 'Valor del servicio de energía', termino: 'otros-conceptos', ayuda: 'Solo si tu recibo lo separa de otros cobros' },
  { campo: 'subsidioRecibo', etiqueta: 'Subsidio en el recibo', termino: 'subsidio', signo: 'quitar', ayuda: 'Si aparece, reemplaza al porcentaje estimado' },
  { campo: 'contribucionRecibo', etiqueta: 'Contribución en el recibo', termino: 'contribucion', ayuda: 'Si aparece, reemplaza al porcentaje estimado' },
  { campo: 'valorAseo', etiqueta: 'Aseo', termino: 'otros-conceptos' },
  { campo: 'valorAlumbrado', etiqueta: 'Alumbrado público', termino: 'otros-conceptos' },
  { campo: 'valorSeguridad', etiqueta: 'Seguridad y convivencia', termino: 'otros-conceptos' },
];

export function FormRecibo() {
  const { estado, dispatch } = useHogar();
  const { recibo } = estado;

  const actualizar = (campo) => (valor) =>
    dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo, valor });

  const diasFechas = diasEntre(recibo.fechaInicio, recibo.fechaFin);
  const fechasInvertidas = recibo.fechaInicio && recibo.fechaFin && diasFechas === null;

  return (
    <section className="panel">
      <h2>Datos de tu factura</h2>
      <p className="privacidad">{PRIVACIDAD}</p>
      <NuevoRecibo />

      <fieldset className="grupo">
        <legend>Periodo facturado</legend>
        <div className="grid-campos">
          <CampoFecha id="fechaInicio" etiqueta="Fecha de inicio del periodo"
            valor={recibo.fechaInicio} onCambio={actualizar('fechaInicio')} />
          <CampoFecha id="fechaFin" etiqueta="Fecha de fin del periodo"
            valor={recibo.fechaFin} onCambio={actualizar('fechaFin')}
            error={fechasInvertidas ? 'La fecha de fin es anterior a la de inicio' : null} />
          <CampoNumero id="dias" etiqueta="Días facturados" unidad="días" termino="dias"
            valor={recibo.dias} onCambio={actualizar('dias')}
            placeholder={diasFechas !== null ? String(diasFechas) : ''}
            ayuda={diasFechas !== null
              ? (recibo.dias === '' ? `Calculado con las fechas: ${formatoNumero(diasFechas)} días` : 'Escrito a mano: tiene prioridad sobre las fechas')
              : 'Se llena solo con las fechas; también puedes escribirlo'} />
          <CampoSelect id="tipoLectura" etiqueta="Tipo de lectura" vacio="Sin indicar" termino="lectura-estimada"
            valor={recibo.tipoLectura} onCambio={actualizar('tipoLectura')} opciones={LECTURAS}
            ayuda="Si es estimada, promedio o ajuste, no entra en tu referencia" />
        </div>
      </fieldset>

      <fieldset className="grupo">
        <legend>Consumo y tarifa</legend>
        <div className="grid-campos">
          {CAMPOS_CONSUMO.map((c) => (
            <CampoNumero key={c.campo} id={c.campo} etiqueta={c.etiqueta}
              unidad={c.unidad} ayuda={c.ayuda} termino={c.termino}
              valor={recibo[c.campo]} onCambio={actualizar(c.campo)} />
          ))}
          <CampoSelect id="estrato" etiqueta="Estrato" valor={recibo.estrato}
            onCambio={actualizar('estrato')} opciones={ESTRATOS} />
          <CampoSelect id="tipoUsuario" etiqueta="Tipo de usuario" vacio="Sin indicar" valor={recibo.tipoUsuario}
            onCambio={actualizar('tipoUsuario')} opciones={TIPOS_USUARIO} />
          <CampoSelect id="cs" ancho etiqueta="Consumo de subsistencia" valor={recibo.cs} termino="subsistencia"
            onCambio={actualizar('cs')} opciones={opcionesSubsistencia(estado.parametros)}
            ayuda="Depende de la altura de tu municipio sobre el nivel del mar" />
        </div>
      </fieldset>

      <fieldset className="grupo">
        <legend>Valores de tu recibo</legend>
        <p className="ayuda">Opcionales. Sirven para separar la energía de los otros cobros de la factura.</p>
        <div className="grid-campos">
          {CAMPOS_VALORES.map((c) => (
            <CampoNumero key={c.campo} id={c.campo} etiqueta={c.etiqueta}
              unidad="$" ayuda={c.ayuda} termino={c.termino} signo={c.signo}
              valor={recibo[c.campo]} onCambio={actualizar(c.campo)} />
          ))}
          <CampoTexto id="comercializador" etiqueta="Comercializador" valor={recibo.comercializador}
            onCambio={actualizar('comercializador')} ayuda="Opcional: la empresa que te factura la energía" />
        </div>
      </fieldset>

      <fieldset className="grupo">
        <legend>Tu hogar</legend>
        <div className="grid-campos">
          {CAMPOS_HOGAR.map((c) => (
            <CampoNumero key={c.campo} id={c.campo} etiqueta={c.etiqueta}
              unidad={c.unidad} ayuda={c.ayuda} termino={c.termino}
              valor={recibo[c.campo]} onCambio={actualizar(c.campo)} />
          ))}
        </div>
      </fieldset>

      <TusDatos />
    </section>
  );
}
