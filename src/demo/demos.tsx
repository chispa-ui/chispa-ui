/** Demos en vivo de los componentes que ya están en React. El sitio de documentación los busca por slug. */
import { useState, type ReactNode } from "react";
import {
  ToastStack,
  ExpandableTable,
  SpotlightGridHero,
  CohortRetention,
  PricingPage,
  AuroraLogin,
  StarRating,
  LoyaltyStampCard,
  VatQuote,
  AppointmentBooking,
  TianguisPriceSign,
  ScrambleMenu,
  HolographicCard,
  SpotlightBento,
  LiquidTabs,
  MagnifyDock,
  AutosaveIndicator,
  DecodeTextSteps,
  LiquidOrbLoader,
  SkeletonToContent,
  StepProgressRing,
  NeubrutalButton,
  SparklerBorderButton,
  CopyMorphButton,
  MagneticLettersButton,
  HoldToDelete,
  AuroraCountdownVerify,
  LiveBorderSubscribe,
  BalloonUpload,
  IridescentUpload,
  LedOtp,
  ParticleCode,
  ArchiveWithUndo,
  SaveButton,
  TerminalVerify,
  TrashBin,
  type Skin,
} from "../index";

export type Family = string;

export interface Entry {
  id: string;
  title: string;
  desc: string;
  tags: string[];
  family: Family;
  accent: string;
  skin: Skin;
  render: (p: { accent: string; skin: Skin }) => ReactNode;
}


/** Tarjeta de ajustes para mostrar SaveButton con una falla simulada. */
function SaveDemo({ accent, skin }: { accent: string; skin: Skin }) {
  const [fail, setFail] = useState(false);
  const night = skin === "noche";
  return (
    <div className={`grid h-[440px] place-items-center p-[18px] ${night ? "bg-[#090b10] text-zinc-100" : "bg-[#f4f5f7] text-slate-900"}`}>
      <div className={`grid w-full max-w-[380px] gap-3.5 rounded-[18px] border p-[18px] ${night ? "border-[#222836] bg-[#11141b]" : "border-[#e3e7ee] bg-white"}`}>
        <div className="flex items-center justify-between"><b className="text-[15px] font-semibold">Configuración de la tienda</b><small className="text-[13px] text-slate-500">Cambios sin guardar</small></div>
        <label className="grid gap-1.5 text-[13px] font-semibold text-slate-500">Nombre de la tienda
          <input defaultValue="Café La Chispa" className={`h-[42px] rounded-[10px] border px-3 text-sm font-medium outline-none ${night ? "border-[#222836] bg-[#0c0f15] text-zinc-100" : "border-[#e3e7ee] bg-[#f6f7f9] text-slate-900"}`} />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-500"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} style={{ accentColor: accent }} />Simular falla de red</label>
        <SaveButton accent={accent} skin={skin} onSave={() => new Promise((ok, no) => setTimeout(fail ? no : ok, 1300))} />
      </div>
    </div>
  );
}

export const ENTRIES: Entry[] = [
  {
    id: "trash-bin", title: "Bote que traga", family: "ilu", accent: "#ff4d2e", skin: "dia",
    desc: "La tapa se abre al acercar un archivo, el papel arrugado llena el bote y al tercero se vacía, se esfuma y cae limpio levantando polvo.",
    tags: ["Apps", "Software", "Despachos", "Tiendas en línea"],
    render: (p) => <TrashBin {...p} className="h-[440px]" />,
  },
  {
    id: "balloon-upload", title: "Globo de carga", family: "ilu", accent: "#ff5a3c", skin: "dia",
    desc: "El globo arrugado se infla con el progreso, se mece más rápido al llenarse y revienta en confeti al 100%. El progreso del demo es simulado.",
    tags: ["Inmobiliaria", "Recursos humanos", "Escuela", "Seguros"],
    render: (p) => <BalloonUpload {...p} className="h-[440px]" />,
  },
  {
    id: "led-otp", title: "Código en matriz de puntos", family: "pre", accent: "#ffb02e", skin: "noche",
    desc: "Cada dígito se enciende punto por punto, como un marcador LED. Al verificar, todo el tablero cambia a verde; si falla, parpadea en rojo.",
    tags: ["Fintech", "Banco", "Telecomunicaciones", "SaaS"],
    render: (p) => <LedOtp {...p} className="h-[440px]" />,
  },
  {
    id: "terminal-verify", title: "Verificación en terminal", family: "pre", accent: "#d33682", skin: "dia",
    desc: "Para productos de desarrolladores: el código se pide en una consola que escribe sola, con barra de progreso en texto y respuestas de éxito o error.",
    tags: ["Software", "Hosting", "Ciberseguridad", "SaaS"],
    render: (p) => <TerminalVerify {...p} className="h-[440px]" />,
  },
  {
    id: "iridescent-upload", title: "Carga en vidrio iridiscente", family: "efx", accent: "#8b5cf6", skin: "dia",
    desc: "Vidrio líquido sobre un fondo tornasol que se mueve, anillos de cristal y burbujas. La barra de progreso brilla como nácar.",
    tags: ["Fintech", "SaaS", "Inteligencia artificial", "Seguros"],
    render: (p) => <IridescentUpload {...p} className="h-[440px]" />,
  },
  {
    id: "particle-code", title: "Código en partículas", family: "efx", accent: "#a78bfa", skin: "noche",
    desc: "Cada dígito que escribes se arma con partículas que salen de la esfera. Si el código es correcto se transforman en palomita; si no, estallan.",
    tags: ["Ciberseguridad", "Fintech", "Gaming", "SaaS"],
    render: (p) => <ParticleCode {...p} className="h-[440px]" />,
  },
  {
    id: "save-button", title: "Guardar con estados", family: "prf", accent: "#2563eb", skin: "dia",
    desc: "Guarda con indicador de carga y se bloquea para no enviar dos veces. Confirma con palomita y \"Guardado\"; si falla, se pone en rojo, explica qué pasó y ofrece reintentar.",
    tags: ["SaaS", "Paneles de control", "Tiendas en línea", "Formularios"],
    render: (p) => <SaveDemo {...p} />,
  },
  {
    id: "archive-undo", title: "Archivar con deshacer", family: "prf", accent: "#4f46e5", skin: "dia",
    desc: "En lugar de preguntar \"¿estás seguro?\", archiva al instante y ofrece deshacer durante cinco segundos, con un anillo que marca el tiempo. Funciona con clic o con Ctrl+Z.",
    tags: ["Correo", "Gestión de tareas", "CRM", "Soporte"],
    render: (p) => <ArchiveWithUndo {...p} className="h-[440px]" />,
  },
  {
    id: "live-border-subscribe", title: "Suscripción con borde vivo", family: "efx", accent: "#8b5cf6", skin: "noche",
    desc: "Un borde de luz recorre la píldora sin parar y deja un brillo debajo. Al suscribirte, la píldora se encoge en una palomita verde.",
    tags: ["Blog", "Revista", "Podcast", "Creador de contenido"],
    render: (p) => <LiveBorderSubscribe {...p} className="h-[440px]" />,
  },
  {
    id: "aurora-countdown-verify", title: "Verificación suave con cuenta regresiva", family: "pre", accent: "#7c3aed", skin: "dia",
    desc: "Minimalista sobre una aurora que se mueve despacio. Las casillas entran escalonadas, acepta pegar el código y un anillo cuenta el tiempo para reenviar.",
    tags: ["Apps", "SaaS", "Tienda en línea", "Clínica"],
    render: (p) => <AuroraCountdownVerify {...p} className="h-[440px]" />,
  },
  {
    id: "hold-to-delete", title: "Mantener para eliminar", family: "pre", accent: "#e5484d", skin: "dia",
    desc: "Para acciones peligrosas: hay que mantenerlo presionado. El color avanza e invierte el texto, el botón tiembla al final y queda un aviso con deshacer y cuenta regresiva.",
    tags: ["SaaS", "Banco", "Almacenamiento en la nube", "Apps"],
    render: (p) => <HoldToDelete {...p} className="h-[440px]" />,
  },
  {
    id: "magnetic-letters-button", title: "Botones magnéticos con letras", family: "pre", accent: "#7c3aed", skin: "noche",
    desc: "Los botones se acercan al cursor como imanes, las letras ruedan una por una al pasar encima y al dar clic sale una onda desde donde tocaste.",
    tags: ["SaaS", "Agencia", "Portafolio", "Startups"],
    render: (p) => <MagneticLettersButton {...p} className="h-[440px]" />,
  },
  {
    id: "copy-morph-button", title: "Copiar con morph", family: "pre", accent: "#16a34a", skin: "dia",
    desc: "El ícono de portapapeles se transforma en palomita, un brillo recorre el texto copiado y aparece la confirmación. Incluye mostrar y ocultar llaves.",
    tags: ["Software", "Fintech", "Documentación", "Hosting"],
    render: (p) => <CopyMorphButton {...p} className="h-[440px]" />,
  },
  {
    id: "sparkler-border-button", title: "Bengala de chispas", family: "efx", accent: "#f97316", skin: "noche",
    desc: "Una chispa recorre el borde sin parar; al pasar el cursor saltan chispas como de bengala y al dar clic estalla una lluvia de chispas con estela y gravedad.",
    tags: ["Lanzamientos", "Eventos", "Gaming", "Pirotecnia"],
    render: (p) => <SparklerBorderButton {...p} className="h-[440px]" />,
  },
  {
    id: "neubrutal-button", title: "Neubrutalismo", family: "sty", accent: "#ffd43b", skin: "dia",
    desc: "Bordes gruesos, sombra sólida desplazada y stickers. Al presionar, el botón se hunde hasta tapar su sombra y los stickers brincan.",
    tags: ["Startups", "Creadores", "Agencia", "Gen Z"],
    render: (p) => <NeubrutalButton {...p} className="h-[440px]" />,
  },
  {
    id: "step-progress-ring", title: "Anillo de progreso por pasos", family: "pre", accent: "#2563eb", skin: "dia",
    desc: "Cuando el avance se puede medir, se muestra: un anillo con porcentaje y tiempo restante, junto a la lista de pasos con el que va en curso. Se puede cancelar, y al terminar el número se convierte en palomita. Lo anuncia a lectores de pantalla.",
    tags: ["Importaciones", "CRM", "Migraciones", "Respaldo"],
    render: (p) => <StepProgressRing {...p} className="h-[440px]" />,
  },
  {
    id: "skeleton-to-content", title: "Esqueleto que se vuelve contenido", family: "pre", accent: "#0f766e", skin: "dia",
    desc: "Mientras carga, la lista muestra su forma con un brillo que la recorre; luego cada producto aparece en su lugar, uno tras otro, sin saltos. Si la red está lenta, a los tres segundos avisa que sigue trabajando.",
    tags: ["Tiendas en línea", "Catálogos", "Noticias", "Paneles"],
    render: (p) => <SkeletonToContent {...p} className="h-[440px]" />,
  },
  {
    id: "liquid-orb-loader", title: "Orbe de líquido", family: "efx", accent: "#06b6d4", skin: "dia",
    desc: "Un orbe de vidrio se llena con dos olas que se cruzan y burbujas que suben. El porcentaje cambia de color justo donde lo toca el líquido. Al llegar a 100% el orbe late. El líquido toma el color de tu marca.",
    tags: ["Almacenamiento", "Sincronización", "Salud", "Bebidas"],
    render: (p) => <LiquidOrbLoader {...p} className="h-[440px]" />,
  },
  {
    id: "decode-text-steps", title: "Texto que se decodifica", family: "efx", accent: "#22c55e", skin: "noche",
    desc: "Cada paso aparece como caracteres revueltos que se ordenan letra por letra hasta leerse, con una barra que avanza debajo. Da sensación de seguridad y de trabajo real en conexiones bancarias, cifrado o verificación de identidad.",
    tags: ["Fintech", "Ciberseguridad", "Verificación de identidad", "Desarrolladores"],
    render: (p) => <DecodeTextSteps {...p} className="h-[440px]" />,
  },
  {
    id: "autosave-indicator", title: "Guardado automático", family: "prf", accent: "#2563eb", skin: "dia",
    desc: "El indicador que responde \"¿ya se guardó?\". Mientras escribes dice \"Cambios sin guardar\", guarda al dejar de teclear un momento y luego marca \"Guardado\" con el tiempo que pasó. Sin conexión cuenta los cambios pendientes y los envía al volver.",
    tags: ["Editores", "Documentos", "Formularios largos", "Notas"],
    render: (p) => <AutosaveIndicator {...p} className="h-[440px]" />,
  },
  {
    id: "magnify-dock", title: "Dock con lupa", family: "nav", accent: "#2563eb", skin: "dia",
    desc: "Una barra de accesos de vidrio esmerilado donde los íconos crecen al acercar el cursor, con una curva suave que levanta a los vecinos. Al abrir uno, rebota y queda marcado con su punto. Íconos propios con degradados y funciona con teclado y en pantallas táctiles.",
    tags: ["Navegación", "Escritorios web", "Lanzadores", "Paneles"],
    render: (p) => <MagnifyDock {...p} className="h-[440px]" />,
  },
  {
    id: "liquid-tabs", title: "Pestañas líquidas", family: "nav", accent: "#6d28d9", skin: "dia",
    desc: "El indicador es una gota que se estira de una pestaña a otra como mercurio: la punta llega primero y la cola la alcanza después, unidas por un filtro «gooey». El contenido entra deslizándose y desenfocándose según la dirección. Pestañas accesibles con flechas, Inicio y Fin.",
    tags: ["Tabs", "Dashboards", "Ajustes", "Apps móviles"],
    render: (p) => <LiquidTabs {...p} className="h-[440px]" />,
  },
  {
    id: "spotlight-bento", title: "Bento con reflector", family: "tar", accent: "#22d3ee", skin: "noche",
    desc: "Una cuadrícula tipo bento donde un reflector sigue al cursor: ilumina el borde de cada mosaico con tu color y deja un halo suave adentro, incluso cruzando de un mosaico a otro. Cuando no hay cursor, la luz pasea sola. Cada mosaico es un enlace con su propia mini gráfica animada.",
    tags: ["Landing pages", "Funciones", "SaaS", "Portafolios"],
    render: (p) => <SpotlightBento {...p} className="h-[440px]" />,
  },
  {
    id: "holographic-card", title: "Tarjeta holográfica", family: "tar", accent: "#a855f7", skin: "noche",
    desc: "Una credencial con foil holográfico de verdad: el arcoíris, los destellos y el brillo siguen el ángulo de la tarjeta mientras se inclina hacia el cursor, igual que una carta coleccionable. Al hacer clic se voltea con rebote y muestra el reverso. Sin cursor, se balancea sola.",
    tags: ["Membresías", "Premios", "Coleccionables", "Perfiles"],
    render: (p) => <HolographicCard {...p} className="h-[440px]" />,
  },
  {
    id: "scramble-menu", title: "Menú que baraja letras", family: "nav", accent: "#e11d48", skin: "dia",
    desc: "Un menú editorial en tipografía monoespaciada: al pasar el cursor, cada palabra baraja sus letras con símbolos aleatorios hasta acomodarse, y a la derecha una pila de miniaturas trae al frente la imagen de esa sección con un giro. Inspirado en los menús con letras que se barajan y pilas de miniaturas de Codrops.",
    tags: ["Portafolios", "Estudios", "Editorial", "Menús"],
    render: (p) => <ScrambleMenu {...p} className="h-[440px]" />,
  },
  {
    id: "tianguis-price-sign", title: "Cartulina de tianguis", family: "mx", accent: "#c1121f", skin: "dia",
    desc: "Un letrero de precios como los del mercado: cartulina fosforescente con textura, cinta en las esquinas y letra de plumón. Escribes producto y precio, eliges el color, y un plumón lo va rotulando letra por letra con todo y subrayado. Sirve para ofertas, menús y precios del día.",
    tags: ["Ofertas", "Mercados", "Fruterías", "Menús"],
    render: (p) => <TianguisPriceSign {...p} className="h-[440px]" />,
  },
  {
    id: "appointment-booking", title: "Agenda de citas", family: "neg", accent: "#7c2d12", skin: "dia",
    desc: "Una reserva en tres toques: servicio con precio, día de la semana (usa las fechas reales y respeta el domingo cerrado) y horario disponible, con los ocupados tachados. Al confirmar, la tarjeta gira y muestra la cita con su hoja de calendario y el aviso de recordatorio.",
    tags: ["Barberías", "Consultorios", "Spas", "Talleres"],
    render: (p) => <AppointmentBooking {...p} className="h-[440px]" />,
  },
  {
    id: "vat-quote", title: "Cotizador con IVA", family: "neg", accent: "#0369a1", skin: "dia",
    desc: "Una cotización editable: cambias cantidades, activas el descuento y el subtotal, el IVA del 16 %, el total y el importe en letras se recalculan al momento. Al enviarla, la hoja se dobla en un avión de papel que sale volando por la esquina.",
    tags: ["Ventas B2B", "Despachos", "Freelancers", "Talleres"],
    render: (p) => <VatQuote {...p} className="h-[440px]" />,
  },
  {
    id: "loyalty-stamp-card", title: "Tarjeta de sellos", family: "mx", accent: "#c1121f", skin: "dia",
    desc: "La clásica tarjeta de cliente frecuente en cartón kraft: un sello de goma baja, golpea y deja un taco entintado y un poco chueco en cada casilla. Al completar diez, la tarjeta suelta un cupón de orden gratis con folio.",
    tags: ["Lealtad", "Taquerías", "Cafeterías", "Barberías"],
    render: (p) => <LoyaltyStampCard {...p} className="h-[440px]" />,
  },
  {
    id: "star-rating", title: "Calificación con estrellas", family: "neg", accent: "#f59e0b", skin: "dia",
    desc: "Una calificación que se siente bien: cada estrella rebota y suelta destellos al elegirla, la frase cambia según la nota y aparecen etiquetas para dar detalle sin escribir. Funciona con flechas del teclado. Al enviar, la tarjeta da las gracias.",
    tags: ["Reseñas", "Delivery", "Restaurantes", "Servicio al cliente"],
    render: (p) => <StarRating {...p} className="h-[440px]" />,
  },
  {
    id: "aurora-login", title: "Inicio de sesión con aurora", family: "pan", accent: "#7c3aed", skin: "dia",
    desc: "Pantalla de acceso a dos columnas: una aurora animada con grano de película y testimonio en tipografía serif, y un formulario con etiquetas flotantes, validación del correo, barra de seguridad de la contraseña, botón para mostrarla y un botón que se vuelve cargador y luego palomita antes de la bienvenida. Opciones de llave de acceso y enlace por correo.",
    tags: ["Autenticación", "SaaS", "Registro", "Formularios"],
    render: (p) => <AuroraLogin {...p} className="h-[440px]" />,
  },
  {
    id: "pricing-page", title: "Página de precios", family: "pan", accent: "#6366f1", skin: "dia",
    desc: "Tres planes con interruptor mensual o anual: la pastilla se desliza, los precios ruedan al nuevo monto y aparece cuánto ahorras al año. El plan recomendado lleva un borde de degradado que gira sin parar. En celular los planes se vuelven un carrusel deslizable con anclaje.",
    tags: ["Precios", "SaaS", "Suscripciones", "Landing pages"],
    render: (p) => <PricingPage {...p} className="h-[440px]" />,
  },
  {
    id: "cohort-retention", title: "Cohortes y retención", family: "dash", accent: "#16a34a", skin: "dia",
    desc: "La tabla triangular de cohortes que usan los equipos de producto: cada celda se pinta según qué tanto regresó esa generación de usuarios, con tooltip y resaltado de fila y columna al pasar el cursor. Cambia entre retención e ingresos con transición, y abajo trae un calendario de actividad estilo mapa de calor con las últimas 26 semanas.",
    tags: ["Producto", "Analítica", "Retención", "Mapas de calor"],
    render: (p) => <CohortRetention {...p} className="h-[560px]" />,
  },
  {
    id: "spotlight-grid-hero", title: "Héroe con rejilla de puntos y linterna", family: "hero", accent: "#10b981", skin: "dia",
    desc: "Rejilla de puntos en lienzo que se ilumina con el color de marca bajo una linterna que sigue al cursor; cada clic lanza una onda que levanta los puntos a su paso. Comando con botón de copiar, insignia de estado que late y tres métricas con un haz de luz que recorre su borde y números que cuentan en vivo.",
    tags: ["Canvas", "Hero", "Developer"],
    render: (p) => <SpotlightGridHero {...p} className="h-[540px]" />,
  },
  {
    id: "expandable-table", title: "Tabla con filas expandibles y grupos", family: "tab", accent: "#0ea5e9", skin: "dia",
    desc: "Filas agrupadas por estado con encabezados fijos que se pliegan. Cada fila trae avance, equipo en avatares encimados, fecha de entrega con alerta cuando está cerca y una mini gráfica de gasto; al abrirla se despliega con animación su lista de tareas (marcarlas mueve la barra de avance) y una línea de actividad reciente. Botón para expandir todo y manejo completo con teclado.",
    tags: ["Tabla", "Expandible", "Proyectos"],
    render: (p) => <ExpandableTable {...p} className="h-[640px]" />,
  },
  {
    id: "toast-stack", title: "Avisos emergentes apilados", family: "not", accent: "#111827", skin: "dia",
    desc: "Sistema de toasts al estilo de las mejores apps: los avisos se apilan encogidos y se abren en abanico al pasar el cursor o con el teclado. Tipos de éxito, error, con botón de deshacer, mensajes con avatar y promesas que pasan de cargando a listo. Barra de tiempo que se pausa al leer, arrastrar de lado para descartar y tres posiciones.",
    tags: ["Notificaciones", "Toast", "Accesible"],
    render: (p) => <ToastStack {...p} className="h-[540px]" />,
  },
];
