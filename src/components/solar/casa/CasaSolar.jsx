import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useHogar } from '../../../hooks/useHogar';
import { useTamano } from '../../../hooks/useTamano';
import { aNumero, formatoNumero as f } from '../../../domain/utilidades';
import { MESES_LARGOS } from '../../../domain/constantes';
import { dimensionarSolar } from '../../../domain/solar';
import { celdasCubierta, celdasParaConsumo, construirCasa, mejoresCeldas, rumbo } from '../../../domain/cubierta';
import {
  DIAS_MES, DIA_TIPICO, HSP_VALLEDUPAR, VALLEDUPAR, alturaSol, anual, azimutSol, curvaDia, horaTexto, horasDeSol, hspDelDia,
  incidencia, mesDelDia, posicionSol, radiacion, radiacionPlano,
} from '../../../domain/sol';
import { CampoNumero, CampoSelect } from '../../ui/Campos';
import { Icono } from '../../ui/Icono';
import { OrigenDato } from '../../ui/OrigenDato';
import { Tabs } from '../../ui/Tabs';
import { ESCALA_RADIACION } from './colores';
import { FormCasa } from './FormCasa';
import { GraficoDia } from './GraficoDia';
import { GraficoMeses } from './GraficoMeses';
import { Superficies } from './Superficies';

const Escenario = lazy(() => import('./Escenario')); // Three.js solo se descarga al abrir esta sección

const NOMBRE_PARED = { frente: 'Fachada', atras: 'Pared de atrás', izquierda: 'Pared izquierda', derecha: 'Pared derecha' };
// Fechas que marcan el año solar
const FECHAS = [{ dia: 80, etiqueta: '21 mar' }, { dia: 172, etiqueta: '21 jun' }, { dia: 266, etiqueta: '23 sep' }, { dia: 355, etiqueta: '21 dic' }];
const MODOS = [{ id: 'natural', etiqueta: 'Luz y sombra' }, { id: 'radiacion', etiqueta: 'Radiación' }];
const HORAS_POR_SEGUNDO = 1;
const DIAS_POR_SEGUNDO = 24;

const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
const cuantos = (n) => `${n} ${n === 1 ? 'panel' : 'paneles'}`;

// Meses seguidos en los que el sol del mediodía queda al norte de la casa
function mesesPorElNorte(lugar) {
  const norte = MESES_LARGOS.filter((_, m) => posicionSol(DIA_TIPICO[m], horasDeSol(DIA_TIPICO[m], lugar).mediodia, lugar)[1] > 0);
  return norte.length > 1 ? `De ${norte[0]} a ${norte.at(-1)}` : null;
}

export function CasaSolar({ solar, ahorro }) {
  const { estado, dispatch } = useHogar();
  const { casa } = estado;
  const cambiar = (cambios) => dispatch({ tipo: 'ACTUALIZAR_CASA', cambios });

  const marco = useRef(null);
  const visible = useTamano(marco).ancho > 0;
  const [abierta, setAbierta] = useState(false);
  if (visible && !abierta) setAbierta(true);

  const [dia, setDia] = useState(() => {
    const hoy = new Date();
    return Math.min(365, Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - new Date(hoy.getFullYear(), 0, 0)) / 86400000));
  });
  const { mes, fecha } = mesDelDia(dia);
  const fechaTexto = `${fecha} de ${MESES_LARGOS[mes]}`;
  const [hora, setHora] = useState(9);
  const [reproduciendo, setReproduciendo] = useState(null); // 'dia' | 'ano' | null
  const [modo, setModo] = useState('natural');
  const [elegida, setElegida] = useState(null);

  // Sin datos del sistema se usan valores de referencia, y se avisa
  const hsp = aNumero(estado.solar.hsp) || HSP_VALLEDUPAR;
  const panelW = aNumero(estado.solar.panelW) || 550;
  const prEscrito = aNumero(estado.solar.pr);
  const pr = prEscrito > 0 && prEscrito <= 1 ? prEscrito : 0.8;
  const [lat, lon] = casa.ubicacion ?? [VALLEDUPAR.lat, VALLEDUPAR.lon];
  const lugar = useMemo(() => ({ lat, lon }), [lat, lon]);

  const { ancho, fondo, altura, frente, techo, caida, inclinacion, posicion, paneles } = casa;
  const modelo = useMemo(() => construirCasa({ ancho, fondo, altura, frente, techo, caida, inclinacion }),
    [ancho, fondo, altura, frente, techo, caida, inclinacion]);
  const celdas = useMemo(() => celdasCubierta(modelo, { posicion }, panelW), [modelo, posicion, panelW]);
  const ocupadas = useMemo(() => {
    const existen = new Set(celdas.map((c) => c.id));
    return new Set(paneles.filter((id) => existen.has(id)));
  }, [celdas, paneles]);

  // Energía de cada cara en el año: todos sus paneles tienen la misma inclinación y orientación
  const porCara = useMemo(() => Object.fromEntries(modelo.caras.map((c) => {
    const meses = radiacionPlano(c.normal, hsp, lugar);
    return [c.id, { meses, ano: anual(meses) }];
  })), [modelo, hsp, lugar]);
  const enCara = (id) => celdas.filter((c) => c.cara === id && ocupadas.has(c.id)).length;
  const kwh = DIAS_MES.map((dias, m) => modelo.caras.reduce((s, c) => s + enCara(c.id) * porCara[c.id].meses[m], 0) * (panelW / 1000) * pr * dias);
  const promedio = kwh.reduce((a, b) => a + b, 0) / 12;
  const n = ocupadas.size;
  // Lo que hay que cubrir sale del recibo. Si falta la cobertura se toma el consumo completo.
  const cobertura = aNumero(estado.solar.cobertura);
  const coberturaValida = cobertura > 0 && cobertura <= 100 ? cobertura : 100;
  const sistema = dimensionarSolar({ kwh: estado.recibo.kwh, ahorro, hsp, pr, cobertura: coberturaValida, panelW, fe: null }).resultado;
  const meta = sistema?.aCubrir ?? null;
  const kwhMesDe = (c) => (porCara[c.cara].ano / 12) * (panelW / 1000) * pr;
  const necesarios = meta > 0 ? celdasParaConsumo(celdas, kwhMesDe, meta) : null;
  const delCalculo = solar.resultado?.paneles ?? null;

  const mejorCara = modelo.caras.reduce((a, b) => (porCara[b.id].ano > porCara[a.id].ano ? b : a));
  const conMasPaneles = modelo.caras.reduce((a, b) => (enCara(b.id) > enCara(a.id) ? b : a));
  const lista = useMemo(() => [
    ...modelo.caras.map((c) => ({ id: c.id, normal: c.normal, nombre: modelo.inclinacion > 0 ? `Cubierta ${rumbo(c.azimut)}` : 'Cubierta' })),
    ...modelo.paredes.map((p) => ({ id: `pared-${p.id}`, normal: p.normal, nombre: `${NOMBRE_PARED[p.id]} (${rumbo(p.azimut)})` })),
  ], [modelo]);
  const foco = lista.some((s) => s.id === elegida) ? elegida : (n > 0 ? conMasPaneles : mejorCara).id;

  const rad = useMemo(() => radiacion(dia, hora, hspDelDia(dia, hsp, lugar.lat), lugar), [dia, hora, hsp, lugar]);
  const instante = useMemo(() => ({
    sol: rad.sol, modo, foco,
    superficies: lista.map((s) => ({ ...s, ...incidencia(rad, s.normal) })),
  }), [rad, modo, foco, lista]);
  const curva = useMemo(() => curvaDia(lista.map((s) => s.normal), dia, hsp, lugar), [lista, dia, hsp, lugar]);
  const { sale, pone } = horasDeSol(dia, lugar);
  const deDia = rad.sol[2] > 0;
  const enFoco = instante.superficies.find((s) => s.id === foco);

  useEffect(() => {
    if (!reproduciendo) return undefined;
    let previo = performance.now();
    let acumulado = 0;
    let id = requestAnimationFrame(function paso(t) {
      const s = (t - previo) / 1000;
      previo = t;
      if (reproduciendo === 'dia') setHora((h) => Math.min(19, h + s * HORAS_POR_SEGUNDO));
      else {
        acumulado += s * DIAS_POR_SEGUNDO;
        const enteros = Math.floor(acumulado);
        acumulado -= enteros;
        if (enteros > 0) setDia((d) => ((d - 1 + enteros) % 365) + 1);
      }
      id = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(id);
  }, [reproduciendo]);
  if (reproduciendo && (!visible || (reproduciendo === 'dia' && hora >= 19))) setReproduciendo(null);

  const agregarUno = () => {
    const [c] = mejoresCeldas(celdas.filter((x) => !ocupadas.has(x.id)), (x) => porCara[x.cara].ano, 1);
    if (c) cambiar({ paneles: [...ocupadas, c.id] });
  };
  const alternar = (que) => {
    if (que === 'dia' && reproduciendo !== 'dia' && hora >= pone) setHora(Math.floor(sale * 4) / 4);
    setReproduciendo(reproduciendo === que ? null : que);
  };
  const ponerHora = (h) => { setReproduciendo(null); setHora(h); };
  const ponerDia = (d) => { setReproduciendo(null); setDia(d); };

  const supuestos = [
    !(aNumero(estado.solar.hsp) > 0) && `${f(HSP_VALLEDUPAR)} horas sol pico, el promedio anual medido en Valledupar`,
    meta > 0 && !(cobertura > 0 && cobertura <= 100) && 'el 100 % de tu consumo',
    !(aNumero(estado.solar.panelW) > 0) && 'paneles de 550 W',
  ].filter(Boolean);
  const norte = mesesPorElNorte(lugar);

  return (
    <section className="casa-solar" ref={marco} aria-labelledby="casa-solar-titulo">
      <h2 id="casa-solar-titulo">El sol sobre tu casa</h2>
      <p className="entradilla">Mueve la hora y la fecha, o arrastra el sol, para ver por dónde pasa y con qué ángulo llegan sus rayos a la casa y a los paneles.</p>

      <div className="casa-grid">
        <div>
          <div className="casa-principal">
          <div className="escenario">
            {abierta && (
              <Suspense fallback={<p className="escena-aviso" role="status">Preparando la casa en 3D…</p>}>
                <Escenario modelo={modelo} celdas={celdas} ocupadas={ocupadas} lugar={lugar} dia={dia} instante={instante}
                  reproduciendo={Boolean(reproduciendo)} onHora={ponerHora}
                  onAgregar={(id) => cambiar({ paneles: [...ocupadas, id] })}
                  onQuitar={(id) => cambiar({ paneles: [...ocupadas].filter((p) => p !== id) })}
                  onMover={(de, a) => cambiar({ paneles: [...ocupadas].map((p) => (p === de ? a : p)) })} />
              </Suspense>
            )}
            <div className="escena-modos">
              <Tabs opciones={MODOS} activa={modo} onCambio={setModo} etiqueta="Qué mostrar en la casa" />
              {modo === 'radiacion' && (
                <div className="escala-radiacion">
                  <i style={{ background: `linear-gradient(90deg, ${ESCALA_RADIACION.join(', ')})` }} />
                  <span>0</span><span>1.000 W/m²</span>
                </div>
              )}
            </div>
          </div>

          <div className="reloj-solar">
            <div className="reloj-control">
              <label htmlFor="casa-hora">{horaTexto(hora)}</label>
              <button type="button" className="secundario" aria-pressed={reproduciendo === 'dia'} onClick={() => alternar('dia')}>
                <Icono nombre={reproduciendo === 'dia' ? 'pausa' : 'reproducir'} tamano={16} />{reproduciendo === 'dia' ? 'Pausar' : 'Ver el día'}
              </button>
              <input id="casa-hora" type="range" min="5" max="19" step="0.25" value={Math.round(hora * 4) / 4}
                aria-valuetext={horaTexto(hora)} onChange={(e) => ponerHora(Number(e.target.value))} />
            </div>
            <div className="reloj-control">
              <label htmlFor="casa-dia">{fechaTexto}</label>
              <button type="button" className="secundario" aria-pressed={reproduciendo === 'ano'} onClick={() => alternar('ano')}>
                <Icono nombre={reproduciendo === 'ano' ? 'pausa' : 'reproducir'} tamano={16} />{reproduciendo === 'ano' ? 'Pausar' : 'Ver el año'}
              </button>
              <input id="casa-dia" type="range" min="1" max="365" value={dia} aria-valuetext={fechaTexto} onChange={(e) => ponerDia(Number(e.target.value))} />
              <div className="reloj-fechas">
                {FECHAS.map((x) => (
                  <button key={x.dia} type="button" className={x.dia === dia ? 'activa' : undefined} onClick={() => ponerDia(x.dia)}>{x.etiqueta}</button>
                ))}
              </div>
            </div>
          </div>

          <dl className="datos-sol">
            <div><dt>Altura</dt><dd>{deDia ? `${Math.round(alturaSol(rad.sol))}°` : '—'}</dd></div>
            <div><dt>Azimut</dt><dd>{deDia ? <>{Math.round(azimutSol(rad.sol))}° <small>{rumbo(azimutSol(rad.sol))}</small></> : '—'}</dd></div>
            <div><dt>Sale</dt><dd>{horaTexto(sale)}</dd></div>
            <div><dt>Se oculta</dt><dd>{horaTexto(pone)}</dd></div>
          </dl>
          <p className="lectura-sol">
            {!deDia ? 'A esta hora no hay sol.' : enFoco.aprovecha > 0.01
              ? <>En «{enFoco.nombre}» los rayos llegan a <b>{Math.round(enFoco.angulo)}°</b> de la perpendicular y se aprovecha el <b>{Math.round(enFoco.aprovecha * 100)} %</b> de la luz directa.</>
              : <>A «{enFoco.nombre}» no le llegan rayos directos, solo la luz que reparte el cielo.</>}
          </p>
          </div>

          <div className="panel">
            <h3>{enFoco.nombre} durante el día <OrigenDato tipo="estimacion" /></h3>
            <p className="ayuda">Un {fechaTexto} con nubosidad promedio. Toca la curva para ir a esa hora.</p>
            <GraficoDia curva={curva} indice={lista.findIndex((s) => s.id === foco)} nombre={enFoco.nombre} hora={hora} actual={enFoco.recibe} onHora={ponerHora} />
            {norte && <p className="ayuda">{norte}, el sol del mediodía pasa por el norte de la casa; el resto del año, por el sur.</p>}
          </div>
        </div>

        <div>
          <FormCasa casa={casa} onCambio={cambiar} />
          <Superficies superficies={instante.superficies} foco={foco} onFoco={setElegida} deDia={deDia} />
        </div>
      </div>

      <div className="panel">
        <h3>Paneles según tu consumo <OrigenDato tipo="estimacion" /></h3>
        <div className="grid-campos consumo-campos">
          <CampoNumero id="casa-kwh" etiqueta="Consumo del mes" unidad="kWh" valor={estado.recibo.kwh}
            onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_RECIBO', campo: 'kwh', valor })} />
          <CampoNumero id="casa-cobertura" etiqueta="Parte que quieres cubrir" unidad="%" placeholder="100" valor={estado.solar.cobertura}
            onCambio={(valor) => dispatch({ tipo: 'ACTUALIZAR_SOLAR', campo: 'cobertura', valor })} />
        </div>
        {!necesarios && <p className="ayuda">Escribe el consumo de tu recibo para saber cuántos paneles necesita esta casa.</p>}
        {necesarios?.alcanza && (
          <p>Para cubrir {f(meta)} kWh al mes, esta cubierta necesita <b>{cuantos(necesarios.elegidas.length)}</b>.
            {delCalculo !== null && delCalculo !== necesarios.elegidas.length && ` El cálculo de arriba da ${delCalculo} porque no tiene en cuenta la inclinación ni la orientación.`}</p>
        )}
        {necesarios && !necesarios.alcanza && (
          <p className="nivel medio">En esta cubierta caben {cuantos(celdas.length)} y no alcanzan para cubrir {f(meta)} kWh al mes.</p>
        )}
        <div className="paneles-controles">
          {necesarios?.elegidas.length > 0 && (
            <button type="button" className="primario" onClick={() => cambiar({ paneles: necesarios.elegidas.map((c) => c.id) })}>
              Colocar {cuantos(necesarios.elegidas.length)}
            </button>
          )}
          <div className="contador" role="group" aria-label="Cantidad de paneles">
            <button type="button" className="secundario" aria-label="Quitar un panel" disabled={n === 0}
              onClick={() => cambiar({ paneles: [...ocupadas].slice(0, -1) })}>−</button>
            <output aria-live="polite">{cuantos(n)}</output>
            <button type="button" className="secundario" aria-label="Agregar un panel en el mejor sitio libre" disabled={n >= celdas.length} onClick={agregarUno}>+</button>
          </div>
          <CampoSelect id="casa-posicion" etiqueta="Posición de los paneles" compacto valor={posicion} vacio={null}
            opciones={[{ valor: 'vertical', etiqueta: 'Verticales' }, { valor: 'horizontal', etiqueta: 'Horizontales' }]}
            onCambio={(v) => cambiar({ posicion: v, paneles: [] })} />
          {n > 0 && <button type="button" className="quitar" onClick={() => cambiar({ paneles: [] })}>Quitar todos</button>}
        </div>

        <p className="ayuda">También puedes tocar la cubierta para poner un panel, tocarlo otra vez para quitarlo o arrastrarlo a otro sitio.</p>
        {paneles.length > n && (
          <p className="nivel medio">{cuantos(paneles.length - n)} ya no {paneles.length - n === 1 ? 'cabe' : 'caben'} con las medidas nuevas.</p>
        )}

        <table className="desglose caras-cubierta">
          <thead><tr><th scope="col">Cara</th><th scope="col" className="valor">Colocados</th><th scope="col" className="valor">Cada panel al año</th></tr></thead>
          <tbody>
            {modelo.caras.map((c) => (
              <tr key={c.id}>
                <td>{modelo.inclinacion > 0 ? mayuscula(rumbo(c.azimut)) : 'Placa plana'}{c === mejorCara && modelo.caras.length > 1 && <small>La que más recibe</small>}</td>
                <td className="valor">{enCara(c.id)} de {celdas.filter((x) => x.cara === c.id).length}</td>
                <td className="valor">{f(porCara[c.id].ano * (panelW / 1000) * pr)} kWh</td>
              </tr>
            ))}
          </tbody>
        </table>

        {n > 0 && (
          <>
            <div className="resumen">
              <div><span className="ayuda">Potencia</span><b>{f((n * panelW) / 1000)} kWp</b></div>
              <div><span className="ayuda">Promedio al mes</span><b>{f(promedio)} kWh</b></div>
              {meta > 0 && <div><span className="ayuda">De lo que quieres cubrir</span><b>{f((promedio / meta) * 100)} %</b></div>}
            </div>
            <GraficoMeses kwh={kwh} meta={meta} mes={mes} onMes={(m) => ponerDia(DIA_TIPICO[m])} />
          </>
        )}
        {supuestos.length > 0 && <p className="aviso casa-supuestos">Mientras completas los datos del sistema, se usan {new Intl.ListFormat('es').format(supuestos)}.</p>}
        <p className="ayuda">
          La casa es un modelo base. El cálculo reparte tus horas sol pico según la posición del sol y supone la misma nubosidad
          todo el año. No incluye la sombra de árboles, tanques ni casas vecinas.
        </p>
      </div>
    </section>
  );
}
