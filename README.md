<p align="center">
  <img src="docs/logo.png" width="96" alt="Chispa UI">
</p>

<h1 align="center">Chispa UI</h1>

<p align="center">
  Componentes animados para React y Tailwind, hechos en México.<br>
  Cada uno se mueve como un objeto real, trae versión de día y de noche, y se pinta con el color de tu marca.
</p>

<p align="center">
  <a href="https://chispa-ui.github.io/chispa-ui/"><b>Documentación y catálogo completo →</b></a>
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6">
  <img alt="Tailwind 4" src="https://img.shields.io/badge/Tailwind-4-38bdf8">
  <img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-16a34a">
</p>

---

## Componentes gratis

36 componentes: ocho de **Archivos y formularios**, siete de **Botones**, cinco de **Carga y estados**, cinco de **Navegación y tarjetas** (dock con lupa, pestañas líquidas, bento con reflector, tarjeta holográfica y menú que baraja letras), cinco de **Negocio** (cartulina de precios de tianguis, agenda de citas, cotizador con IVA, tarjeta de sellos y calificación con estrellas) tres de **Dashboards y pantallas** (inicio de sesión con aurora, página de precios y cohortes de retención) y tres de **Héroes, tablas, avisos y landings** (héroe con rejilla y linterna, tabla con filas expandibles y avisos emergentes apilados). Todos se prueban en la [documentación](https://chispa-ui.github.io/chispa-ui/). Abajo hay algunos en movimiento.

| | |
|:---:|:---:|
| <img src="docs/gifs/bote-que-traga.gif" width="400" alt="Bote que traga"><br>**Bote que traga** · Ilustrados<br><sub>Arrastra archivos al bote: la tapa se abre, el papel arrugado lo llena y al final se vacía y cae limpio.</sub> | <img src="docs/gifs/globo-de-carga.gif" width="400" alt="Globo de carga"><br>**Globo de carga** · Ilustrados<br><sub>El globo se infla con el progreso de la subida y revienta en confeti al 100%.</sub> |
| <img src="docs/gifs/codigo-matriz-de-puntos.gif" width="400" alt="Código en matriz de puntos"><br>**Código en matriz de puntos** · Premium<br><sub>Cada dígito se enciende punto por punto, como un marcador LED.</sub> | <img src="docs/gifs/verificacion-en-terminal.gif" width="400" alt="Verificación en terminal"><br>**Verificación en terminal** · Premium<br><sub>El código se pide en una consola que escribe sola, con barra de progreso en texto.</sub> |
| <img src="docs/gifs/carga-vidrio-iridiscente.gif" width="400" alt="Carga en vidrio iridiscente"><br>**Carga en vidrio iridiscente** · Efectos<br><sub>Vidrio líquido sobre un fondo tornasol, con barras que brillan como nácar.</sub> | <img src="docs/gifs/codigo-en-particulas.gif" width="400" alt="Código en partículas"><br>**Código en partículas**  · Efectos<br><sub>Miles de partículas forman cada dígito y se vuelven palomita al verificar.</sub> |
| <img src="docs/gifs/guardar-con-estados.gif" width="400" alt="Guardar con estados"><br>**Guardar con estados** · Profesionales<br><sub>Carga, guardado y error con reintento. Se bloquea mientras guarda para no enviar dos veces.</sub> | <img src="docs/gifs/archivar-con-deshacer.gif" width="400" alt="Archivar con deshacer"><br>**Archivar con deshacer** · Profesionales<br><sub>Archiva al instante y deja deshacer cinco segundos, con clic o con Ctrl+Z.</sub> |

## Pruébalos en tu máquina

```bash
git clone https://github.com/chispa-ui/chispa-ui.git
cd chispa-ui
npm install
npm run dev
```

Abre la dirección que aparece en la terminal. Ahí puedes cambiar cada componente entre día y noche, probar seis colores y encender el sonido.

## Úsalos en tu proyecto

Chispa UI funciona estilo "copia y pega": el código queda en tu proyecto y lo puedes modificar a tu gusto.

**1. Copia estas carpetas** a tu proyecto, por ejemplo en `src/chispa/`:

```
src/lib/          utilidades compartidas (sonido, confeti, partículas)
src/styles/       estilos base
src/components/   copia solo los componentes que vayas a usar
```

**2. Importa los estilos base una vez**, en `main.tsx` o en el `layout.tsx` de Next.js:

```tsx
import "./chispa/styles/chispa.css";
```

**3. Carga las tipografías.** Todos usan Inter, Space Grotesk y JetBrains Mono; algunos usan además letras de mano o de estilo (Caveat, Playfair Display, Alfa Slab One, Geist…). Con esta línea quedan todas en HTML:

```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@500;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Instrument+Serif:ital@0;1&family=Caveat:wght@600;700&family=Permanent+Marker&family=Yellowtail&family=Alfa+Slab+One&family=VT323&family=Press+Start+2P&family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500;600&family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap" rel="stylesheet">
```

**4. Úsalos:**

```tsx
import { BalloonUpload } from "./chispa/components/balloon-upload/BalloonUpload";

export function SubirContrato() {
  return (
    <BalloonUpload
      className="h-[440px] rounded-3xl"
      accent="#2563eb"
      skin="noche"
      upload={async (file, onProgress) => {
        // sube el archivo a tu servidor y reporta el avance
        await subirConProgreso(file, onProgress);
      }}
      onComplete={(f) => console.log("Listo:", f.name)}
    />
  );
}
```

Para guardar de verdad, pasa una función que devuelva una promesa; si se rechaza, el botón muestra el error y ofrece reintentar:

```tsx
import { SaveButton } from "./chispa/components/save-button/SaveButton";

<SaveButton accent="#2563eb" onSave={() => fetch("/api/ajustes", { method: "PUT", body }).then((r) => { if (!r.ok) throw r; })} />
```

### Props que comparten todos

| Prop | Tipo | Qué hace |
|---|---|---|
| `accent` | `string` | Color de marca. El tono claro y el oscuro se calculan solos. |
| `skin` | `"dia" \| "noche"` | Versión de día o de noche. |
| `className` | `string` | Clases de Tailwind para el contenedor. Dale una altura, por ejemplo `h-[440px]`; las pantallas completas ya traen 560 px mínimo. |
| `labels` | `object` | Todos los textos, por si quieres cambiarlos o traducirlos. |

### Cada componente

| Componente | Props principales |
|---|---|
| `TrashBin` | `files`, `onDelete`, `onRestore`, `onEmpty`, `loop` |
| `BalloonUpload` | `upload`, `onComplete`, `maxSize`, `accept`, `showDemo` |
| `LedOtp` | `length`, `onVerify`, `onResend`, `resendSeconds`, `destination` |
| `TerminalVerify` | `length`, `onVerify`, `maxTries`, `command`, `destination`, `welcome` |
| `IridescentUpload` | `upload`, `onComplete`, `maxRows`, `multiple`, `accept` |
| `ParticleCode` | `length`, `onVerify`, `onSuccess`, `successColor` |
| `SaveButton` | `onSave` (si la promesa falla, muestra el error), `labels`, `messages`, `savedFor`, `onStateChange`, `block` |
| `ArchiveWithUndo` | `items`, `undoSeconds`, `onCommit` (aquí archivas de verdad), `onUndo`, `keyboard` |
| `AppointmentBooking` | `services`, `days`, `closedWeekdays`, `open`, `close`, `step`, `isTaken`, `onBook` |
| `VatQuote` | `lines`, `taxRate`, `discountRate`, `send` (puede ser promesa), `onChange`, `inWords` |
| `LoyaltyStampCard` | `stamps`, `defaultCount`, `coupon`, `onStamp`, `onComplete` |
| `StarRating` | `phrases`, `tags`, `onSubmit` (recibe nota y etiquetas), `onChange` |
| `AuroraLogin` | `onLogin` (devuelve true o false; puede ser promesa), `onPasskey`, `onMagicLink`, `onForgot`, `defaultEmail` |
| `PricingPage` | `plans`, `yearlyDiscount`, `currency`, `onChoose` |
| `CohortRetention` | `cohorts`, `revenuePerUser`, `activity`, `months` |
| `SpotlightGridHero` | `title`, `subtitle`, `command`, `stats`, `live`, `gap` |
| `ExpandableTable` | `projects`, `groups`, `defaultOpen`, `urgentDays`, `onTaskToggle` |
| `ToastStack` | `toaster` (o el global `toast`), `position`, `showcase` (con `false` queda fija en la ventana), `max` |
| `TianguisPriceSign` | `defaultProduct`, `defaultPrice`, `unit`, `colors`, `editable`, `onWrite` |

`onVerify` recibe el código y devuelve `true` o `false` (también puede ser una promesa). Si no lo pasas, el componente funciona en modo demo con un código de prueba visible.

`upload` recibe el archivo y una función `onProgress(0..100)`. Si no lo pasas, el progreso es simulado y el archivo no sale del navegador.

### Sonido

Los sonidos se sintetizan en el navegador, sin archivos de audio. Están apagados por defecto:

```tsx
import { setSoundEnabled } from "./chispa/lib/sound";

<button onClick={() => setSoundEnabled(true)}>Encender sonido</button>
```

### Accesibilidad

- Funcionan con teclado y lector de pantalla.
- Si la persona pidió reducir el movimiento en su sistema, las animaciones se apagan y todo sigue funcionando.
- Los componentes de Next.js ya traen `"use client"`.

## Chispa UI Pro

La versión Pro tiene 247 componentes en React: las colecciones completas de **Archivos y formularios** (49), **Botones** (55), **Carga y estados** (34), **Navegación y tarjetas** (38), **Negocio** (30), **Dashboards y pantallas** (21) y **Héroes, tablas, avisos y landings** (20). Entre ellos hay una caja fuerte con perilla, un interruptor con cadena, un péndulo de Newton en 3D, un archivero de secciones, una vitrina de lujo con acabados, un gafete colgante con física de cuerda, una caja registradora antigua, un trompo al pastor en 3D, un globo de operaciones en vivo y una terminal de trading. La última colección trae un héroe con malla de degradado en WebGL, un orbe de cristal en 3D, una hoja de cálculo editable, una tabla de diez mil filas en vivo, una isla dinámica y cinco landing pages completas.

La versión Pro abre muy pronto.

## Licencia

[MIT](LICENSE). Úsalos en proyectos personales y comerciales.
