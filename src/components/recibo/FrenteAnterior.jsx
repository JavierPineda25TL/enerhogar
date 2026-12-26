import { useHogar } from '../../hooks/useHogar';
import { formatoNumero, formatoPesos } from '../../domain/utilidades';
import { useConfirmacion } from '../ui/Confirmacion';

const mostrar = (valor, unidad) => (unidad.startsWith('$') ? formatoPesos(valor) : formatoNumero(valor));
const signo = (v) => (v > 0 ? '+' : '');

function Frase({ filas }) {
  const total = filas.find((x) => x.id === 'total');
  if (!total || Math.round(total.diferencia) === 0) return null;
  const partes = filas
    .filter((x) => ['energia', 'aseo', 'alumbrado'].includes(x.id) && Math.round(x.diferencia) !== 0)
    .map((x) => `${x.titulo.toLowerCase()} ${signo(x.diferencia)}${formatoPesos(x.diferencia)}`);
  return (
    <p>
      Pagas <b>{formatoPesos(Math.abs(total.diferencia))} {total.diferencia > 0 ? 'más' : 'menos'}</b>
      {partes.length > 0 && <>: {partes.join(', ')}</>}.
    </p>
  );
}

// El recibo actual al lado del último que se guardó
export function FrenteAnterior({ datos }) {
  const { estado, dispatch } = useHogar();
  const [confirmar, dialogo] = useConfirmacion();
  if (!datos) return null;
  const { anterior, filas } = datos;

  const quitar = async () => {
    const seguir = await confirmar({
      titulo: '¿Quitar el recibo guardado?',
      texto: `Se borrará el recibo que terminó el ${anterior.fechaFin}. Su consumo sigue en el historial.`,
      accion: 'Quitar recibo',
      peligro: true,
    });
    if (seguir) dispatch({ tipo: 'QUITAR_RECIBO_ANTERIOR', indice: estado.recibosAnteriores.length - 1 });
  };

  return (
    <section className="panel frente-anterior">
      <h2>Frente a tu recibo guardado</h2>
      {filas ? (
        <>
          <Frase filas={filas} />
          <table className="desglose">
            <thead>
              <tr><th scope="col">Concepto</th><th scope="col" className="valor">{anterior.fechaFin}</th><th scope="col" className="valor">Actual</th><th scope="col" className="valor">Cambio</th></tr>
            </thead>
            <tbody>
              {filas.map((x) => (
                <tr key={x.id} className={x.id === 'total' ? 'total' : undefined}>
                  <td>{x.titulo}{!x.unidad.startsWith('$') && <small className="ayuda"> {x.unidad}</small>}</td>
                  <td className="valor">{mostrar(x.antes, x.unidad)}</td>
                  <td className="valor">{mostrar(x.ahora, x.unidad)}</td>
                  <td className="valor">{x.pct === null ? '—' : `${signo(x.pct)}${formatoNumero(x.pct)} %`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : <p>Escribe los valores del recibo actual para compararlo con el que terminó el {anterior.fechaFin}.</p>}
      <button type="button" className="enlace" onClick={quitar}>Quitar el recibo guardado</button>
      {dialogo}
    </section>
  );
}
