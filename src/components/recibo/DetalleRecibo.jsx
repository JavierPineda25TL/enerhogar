import { useHogar } from '../../hooks/useHogar';
import { GRUPOS_DETALLE } from '../../domain/detalle';
import { CampoFecha, CampoNumero } from '../ui/Campos';

// Los demás valores de la factura, agrupados como aparecen en el recibo. Todos son opcionales.
export function DetalleRecibo() {
  const { estado, dispatch } = useHogar();
  const { recibo } = estado;

  return (
    <section className="panel detalle-recibo">
      <h2>Más valores de tu recibo</h2>
      <p className="ayuda">Opcionales. Abre solo los grupos que traiga tu factura: con ellos la app comprueba las sumas.</p>
      {GRUPOS_DETALLE.map((g) => {
        const llenos = g.campos.filter((c) => recibo[c.campo] !== '').length;
        return (
          <details key={g.id} className="grupo-detalle">
            <summary><b>{g.titulo}</b> <span className="ayuda">{llenos} de {g.campos.length}</span></summary>
            <div className="grid-campos">
              {g.campos.map((c) => {
                const comun = {
                  id: c.campo, etiqueta: c.etiqueta, ayuda: c.ayuda, termino: c.termino, valor: recibo[c.campo],
                  onCambio: (valor) => dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo: c.campo, valor }),
                };
                return c.tipo === 'fecha'
                  ? <CampoFecha key={c.campo} {...comun} />
                  : <CampoNumero key={c.campo} {...comun} unidad={c.unidad} signo={c.signo} />;
              })}
            </div>
          </details>
        );
      })}
    </section>
  );
}
