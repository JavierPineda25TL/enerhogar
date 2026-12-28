<p align="center">
  <img src="public/logo.png" alt="Logo de EnerHogar" width="120" />
</p>

<h1 align="center">EnerHogar</h1>

<p align="center">
  Entiende tu factura de energía y sigue el consumo de tu hogar.<br />
  Herramienta informativa para la ciudadanía en Colombia.
</p>

<p align="center">
  <a href="https://javierpineda25tl.github.io/enerhogar/">
    <img src="https://img.shields.io/badge/Abrir_EnerHogar-0B7A4B?style=for-the-badge" alt="Abrir EnerHogar" height="40"/>
  </a>
</p>

<p align="center">
  <a href="https://javierpineda25tl.github.io/enerhogar/">javierpineda25tl.github.io/enerhogar</a>
</p>

---

## ¿Qué es?

EnerHogar es una aplicación web que ayuda a cualquier persona a leer su recibo de energía eléctrica:
cuánto consume por día, cuánto paga y qué parte del total es energía, cómo cambia su consumo entre
periodos y qué puede revisar en casa.

Todo funciona en el navegador. **Los datos se guardan solo en tu equipo y no se envían a ningún servidor.**

## Funciones

**Nivel básico**
- **Guía del recibo:** un recibo de ejemplo en 3D, sin datos personales, que se gira y se toca. Cada parte se levanta
  y al lado se escribe el valor propio, que queda en «Mi recibo».
- **Mi recibo:** periodo facturado, días, tipo de lectura, consumo y tarifa. Separa la energía estimada,
  la energía según el recibo y los otros conceptos de la factura (aseo, alumbrado, intereses, ajustes).
- **Todos los valores del recibo:** campos opcionales para las lecturas, los componentes del CU, las cuotas y
  la mora, el detalle de aseo y alumbrado, el estado de cuenta y la calidad del servicio. La app comprueba que
  las sumas del recibo cuadren.
- **Recibo siguiente:** guarda el recibo actual, corre el historial los meses que correspondan y compara los dos.
- **Historial:** hasta 12 periodos, comparados en **kWh por día** para que periodos de distinta duración no
  den conclusiones falsas. Las lecturas estimadas o de ajuste se muestran pero no entran en la referencia.
- **Indicadores:** consumo diario, variación frente al periodo anterior, consumo por persona y por área,
  asequibilidad y huella de carbono.
- **Cómo leer tu recibo:** glosario sencillo (kWh, kW, subsidio, contribución, lectura estimada…) y lo que
  la factura puede y no puede decir.

**Gestión avanzada (opcional)**
- Inventario de equipos y diagrama de Pareto.
- Medidas de ahorro, meta energética y registro de acciones con comparación antes y después.
- Prediseño de un sistema solar fotovoltaico.
- Casa en 3D con el recorrido del sol en Valledupar: ángulo de los rayos sobre cada superficie a cualquier hora y
  fecha, y paneles en la cubierta según el consumo.
- Autoevaluación voluntaria de la gestión de la energía en el hogar.

**Además:** informe en PDF, exportar e importar tus datos en un archivo JSON, y el origen de cada cifra
(del recibo, calculada o estimada).

## Usarla en tu computador

Necesitas [Node.js](https://nodejs.org/) 20 o superior.

```bash
git clone https://github.com/JavierPineda25TL/enerhogar.git
cd enerhogar
npm install
npm run dev
```

Abre la dirección que aparece en la terminal (normalmente `http://localhost:5173`).

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Inicia la app en modo desarrollo |
| `npm run build` | Genera la versión para publicar en la carpeta `dist` |
| `npm run preview` | Muestra la versión generada |
| `npm test` | Ejecuta las pruebas (Vitest) |
| `npm run lint` | Revisa el código (Oxlint) |

## Publicarla

Cada cambio que llega a `main` se prueba y se publica solo en GitHub Pages
(`.github/workflows/publicar.yml`). Requiere elegir una vez **Settings → Pages → Source → GitHub Actions**.

## Cómo está hecho

- React 19 + Vite, sin servidor ni base de datos.
- `src/domain`: cálculos en funciones puras, con pruebas en Vitest.
- `src/state`: estado global con un reducer, guardado en `localStorage` con migración de versiones anteriores.
- `src/hooks/useResultados.js`: todos los resultados se derivan del estado.
- `src/components`: interfaz por secciones. La vista 3D usa Three.js y se descarga solo al abrir «Energía solar».
- `public/mapa`: calles y direcciones de Valledupar, con sus [licencias](public/mapa/LICENCIA.md).

## Alcance y advertencias

- Es una herramienta **informativa**. Las cifras marcadas como estimación son aproximadas y no reemplazan la
  factura oficial del comercializador.
- Una alerta de consumo inusual es una señal para revisar, no un diagnóstico.
- No abras tableros eléctricos ni manipules el medidor; las revisiones las hace personal certificado.
- Los parámetros tarifarios (subsidios, contribución, consumo de subsistencia) son valores de referencia
  editables: verifica los vigentes con tu comercializador.
- La app no está certificada y su uso no implica cumplimiento de ninguna norma ISO. No reemplaza al
  comercializador, al operador de red, a la CREG, a la Superintendencia de Servicios Públicos ni los canales
  de reclamación del usuario.

- La casa en 3D es un modelo base. Supone la misma nubosidad todo el año y no incluye la sombra de árboles,
  tanques ni casas vecinas.

## Marco de referencia

Ley 142 de 1994 (arts. 147 y 148), Ley 697 de 2001, Ley 1715 de 2014, Ley 2099 de 2021, PAI-PROURE 2022-2030
(UPME), y las normas ISO 50001, 50006 y 50015 como referencias conceptuales.
