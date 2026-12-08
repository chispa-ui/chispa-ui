import { useEffect, useState, type ReactNode } from "react";
import {
  BalloonUpload,
  IridescentUpload,
  LedOtp,
  ParticleCode,
  ArchiveWithUndo,
  SaveButton,
  TerminalVerify,
  TrashBin,
  isSoundEnabled,
  onSoundChange,
  setSoundEnabled,
  sfx,
  type Skin,
} from "../index";

type Family = "ilu" | "pre" | "efx" | "prf";
const FAMILIES: Record<Family, string> = { ilu: "Ilustrados", pre: "Premium", efx: "Efectos", prf: "Profesionales" };
const SWATCHES = ["#ff4d2e", "#2563eb", "#16a34a", "#7c3aed", "#ec4899"];

interface Entry {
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

const ENTRIES: Entry[] = [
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
];

function Seg({ value, onChange }: { value: Skin; onChange: (s: Skin) => void }) {
  return (
    <div className="flex rounded-[10px] border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
      {(["dia", "noche"] as Skin[]).map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === s}
          onClick={() => { onChange(s); sfx("tick"); }}
          className="min-h-[34px] cursor-pointer rounded-lg px-3 text-[13px] font-semibold text-zinc-500 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900"
        >
          {s === "dia" ? "Día" : "Noche"}
        </button>
      ))}
    </div>
  );
}

function Swatches({ list, value, onChange }: { list: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((c, i) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          aria-label={i ? `Color ${i + 1}` : "Color original"}
          onClick={() => { onChange(c); sfx("tick"); }}
          className="size-7 cursor-pointer rounded-full border-[3px] border-white shadow-[0_0_0_1px_#e4e4e7] aria-pressed:shadow-[0_0_0_2px_#18181b] dark:border-zinc-900 dark:shadow-[0_0_0_1px_#27272a] dark:aria-pressed:shadow-[0_0_0_2px_#f4f4f5]"
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

function Card({ e, globalSkin, globalAccent }: { e: Entry; globalSkin: Skin | null; globalAccent: string | null }) {
  const list = [e.accent, ...SWATCHES.filter((x) => x !== e.accent)].slice(0, 6);
  const [skin, setSkin] = useState<Skin>(e.skin);
  const [accent, setAccent] = useState(e.accent);
  useEffect(() => { if (globalSkin) setSkin(globalSkin); }, [globalSkin]);
  useEffect(() => { if (globalAccent) setAccent(globalAccent === "orig" ? e.accent : globalAccent); }, [globalAccent, e.accent]);
  return (
    <article id={e.id} className="flex flex-col overflow-hidden rounded-[22px] border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      {e.render({ accent, skin })}
      <div className="grid gap-2 border-t border-zinc-200 px-[18px] pt-4 pb-[18px] dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2.5">
          <h3 className="font-display text-[21px] font-bold tracking-tight">{e.title}</h3>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[13px] font-bold whitespace-nowrap text-emerald-800">{FAMILIES[e.family]}</span>
        </div>
        <p className="m-0 text-[15px] text-zinc-500 dark:text-zinc-400">{e.desc}</p>
        <div className="flex flex-wrap gap-1.5">
          {e.tags.map((t) => (
            <span key={t} className="rounded-md border border-zinc-200 px-2 text-[13px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">{t}</span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Seg value={skin} onChange={setSkin} />
          <Swatches list={list} value={accent} onChange={setAccent} />
        </div>
      </div>
    </article>
  );
}

export function App() {
  const [sound, setSound] = useState(isSoundEnabled());
  const [family, setFamily] = useState<Family | "all">("all");
  const [gSkin, setGSkin] = useState<Skin | null>(null);
  const [gAccent, setGAccent] = useState<string | null>(null);
  useEffect(() => onSoundChange(setSound), []);

  const shown = ENTRIES.filter((e) => family === "all" || e.family === family);
  const combos = ENTRIES.reduce((a, e) => a + 2 * Math.min(6, 1 + SWATCHES.filter((x) => x !== e.accent).length), 0);

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-4 px-[max(5vw,16px)] py-2.5">
          <a href="#top" className="flex items-center gap-2.5 font-display text-xl font-bold no-underline">
            <img src="/logo.png" alt="" className="size-7 rounded-md" />
            Chispa UI
          </a>
          <span className="font-medium text-zinc-500">Componentes</span>
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => { setSoundEnabled(!sound); if (!sound) setTimeout(() => sfx("chime", 1.2)); }}
            className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-zinc-200 px-3.5 font-semibold aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-800"
          >
            {sound ? "Sonido encendido" : "Sonido apagado"}
          </button>
        </div>
      </header>

      <section id="top" className="px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)]">
        <div className="mx-auto grid max-w-[1240px] items-end gap-7 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="font-display text-[clamp(34px,5vw,52px)] leading-none font-bold tracking-tight text-balance">
              Componentes con peso, luz y sonido
            </h1>
            <p className="mt-3 max-w-[62ch] text-zinc-500">
              Componentes animados para React y Tailwind, hechos en México. Cada uno trae versión de día y de noche, y se pinta con el color de tu marca.
            </p>
          </div>
          <div className="grid gap-2.5 rounded-[18px] border border-zinc-200 p-4 dark:border-zinc-800">
            <div>
              <span className="font-display text-[clamp(28px,4vw,38px)] leading-none font-bold text-chispa">{combos}</span>{" "}
              <b className="font-display">combinaciones</b>
            </div>
            <span className="text-sm text-zinc-500">Prueba todos a la vez en una versión y un color:</span>
            <div className="flex flex-wrap items-center gap-2.5">
              <Seg value={gSkin ?? "dia"} onChange={setGSkin} />
              <Swatches list={SWATCHES} value={gAccent ?? ""} onChange={setGAccent} />
              <button
                type="button"
                onClick={() => { setGAccent("orig"); sfx("tick"); }}
                className="cursor-pointer text-sm font-semibold text-zinc-500 underline"
              >
                Colores originales
              </button>
            </div>
          </div>
        </div>
      </section>

      <main className="px-[max(5vw,16px)] pb-16">
        <div className="mx-auto mb-[18px] flex max-w-[1240px] flex-wrap gap-2">
          {(["all", "ilu", "pre", "efx", "prf"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={family === f}
              onClick={() => { setFamily(f); sfx("tick"); }}
              className="min-h-[42px] cursor-pointer rounded-full border border-zinc-200 px-4 font-semibold aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-800"
            >
              {f === "all" ? "Todos" : FAMILIES[f]}{" "}
              <em className="not-italic opacity-60">{f === "all" ? ENTRIES.length : ENTRIES.filter((e) => e.family === f).length}</em>
            </button>
          ))}
        </div>
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fill,minmax(min(100%,470px),1fr))] gap-[22px]">
          {shown.map((e) => (
            <Card key={e.id} e={e} globalSkin={gSkin} globalAccent={gAccent} />
          ))}
        </div>
      </main>
    </div>
  );
}
