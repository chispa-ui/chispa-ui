import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isSoundEnabled, onSoundChange, setSoundEnabled, sfx, type Skin } from "../index";
import catalogData from "./catalog.json";
import propsData from "./props.json";
import { ENTRIES } from "./demos";
import { EDITION, PRO_URL, REPO_URL } from "./edition";

interface Comp {
  slug: string;
  name: string;
  title: string;
  description: string;
  section: string;
  sectionName: string;
  kind: string;
  tags: string[];
  tier: "gratis" | "pro";
  react: boolean;
}
interface PropRow { name: string; type: string; optional: boolean; doc: string; default?: string }
interface PropInfo { summary: string; props: PropRow[]; passesHtml: string | null }

const CATALOG = catalogData as { total: number; sections: { slug: string; name: string }[]; components: Comp[] };
const PROPS = propsData as Record<string, PropInfo>;
const DEMOS = new Map(ENTRIES.map((e) => [e.id, e]));
const BASE = import.meta.env.BASE_URL;
const SWATCHES = ["#ff4d2e", "#2563eb", "#16a34a", "#7c3aed", "#ec4899", "#f59e0b"];
const SECTION_ICON: Record<string, string> = {
  "archivos-formularios": "📎",
  botones: "🔘",
  "carga-estados": "⏳",
  negocio: "🧾",
  "navegacion-tarjetas": "🧭",
  "dashboards-pantallas": "📊",
};

/** Ruta basada en el hash, para que el sitio funcione en GitHub Pages y como archivo suelto. */
function useRoute() {
  const read = () => location.hash.replace(/^#\/?/, "").split("?")[0];
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
}

const preview = (slug: string) => `${BASE}previews/${slug}.webp`;
const isLive = (c: Comp) => c.react && DEMOS.has(c.slug);

function status(c: Comp): { label: string; tone: string } {
  if (isLive(c)) return { label: "React listo", tone: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" };
  if (c.react) return { label: "React en Pro", tone: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300" };
  return { label: "React en camino", tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" };
}

function Tier({ t }: { t: Comp["tier"] }) {
  return t === "gratis" ? (
    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">Gratis</span>
  ) : (
    <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-bold text-amber-300 dark:bg-amber-300 dark:text-zinc-900">Pro</span>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => { onClick(); sfx("tick"); }}
      className="min-h-10 cursor-pointer rounded-full border border-zinc-200 px-3.5 text-sm font-semibold whitespace-nowrap text-zinc-600 transition-colors hover:border-zinc-400 aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-800 dark:text-zinc-300 dark:aria-pressed:border-zinc-100 dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900"
    >
      {children}
    </button>
  );
}

function Code({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-zinc-400">
        <span className="font-mono">{label ?? "tsx"}</span>
        <button
          type="button"
          className="cursor-pointer rounded-md px-2 py-1 font-semibold text-zinc-300 hover:bg-white/10"
          onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); sfx("tick"); setTimeout(() => setCopied(false), 1400); }}
        >
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-zinc-100"><code>{code}</code></pre>
    </div>
  );
}

function Header({ route }: { route: string }) {
  const [sound, setSound] = useState(isSoundEnabled());
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => onSoundChange(setSound), []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("chispa-tema", dark ? "oscuro" : "claro"); } catch { /* sin almacenamiento */ }
  }, [dark]);
  const link = (to: string, label: string) => (
    <a
      href={`#/${to}`}
      aria-current={route.split("/")[0] === to ? "page" : undefined}
      className="rounded-full px-3 py-2 text-sm font-semibold text-zinc-500 no-underline hover:text-zinc-900 aria-[current=page]:bg-zinc-100 aria-[current=page]:text-zinc-900 dark:hover:text-white dark:aria-[current=page]:bg-zinc-800 dark:aria-[current=page]:text-white"
    >
      {label}
    </a>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-2 px-[max(4vw,16px)] py-2.5">
        <a href="#/" className="mr-2 flex items-center gap-2.5 font-display text-xl font-bold text-inherit no-underline">
          <img src={`${BASE}logo.png`} alt="" className="size-8 rounded-lg" />
          Chispa UI
          {EDITION === "pro" && <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 text-xs font-bold text-amber-300 dark:bg-amber-300 dark:text-zinc-900">Pro</span>}
        </a>
        <nav className="flex flex-wrap gap-1">
          {link("", "Inicio")}
          {link("componentes", "Componentes")}
          {link("instalacion", "Instalación")}
        </nav>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => { setSoundEnabled(!sound); if (!sound) setTimeout(() => sfx("chime", 1.2)); }}
            className="min-h-10 cursor-pointer rounded-full border border-zinc-200 px-3.5 text-sm font-semibold aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-800 dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900"
          >
            {sound ? "Sonido encendido" : "Sonido apagado"}
          </button>
          <button
            type="button"
            aria-label={dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
            onClick={() => setDark(!dark)}
            className="grid size-10 cursor-pointer place-items-center rounded-full border border-zinc-200 dark:border-zinc-800"
          >
            {dark ? "☀︎" : "☾"}
          </button>
        </div>
      </div>
    </header>
  );
}

function CompCard({ c }: { c: Comp }) {
  const st = status(c);
  return (
    <a
      href={`#/c/${c.slug}`}
      className="group flex flex-col overflow-hidden rounded-[20px] border border-zinc-200 bg-white text-inherit no-underline transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img src={preview(c.slug)} alt="" loading="lazy" className="size-full object-cover object-center transition duration-500 group-hover:scale-[1.04]" />
        <div className="absolute top-2.5 left-2.5 flex gap-1.5"><Tier t={c.tier} /></div>
      </div>
      <div className="grid gap-1.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="m-0 font-display text-[17px] leading-tight font-bold tracking-tight">{c.title}</h3>
        </div>
        <p className="m-0 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">{c.description}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
          <span className={`rounded-full px-2 py-0.5 font-semibold ${st.tone}`}>{st.label}</span>
          <span className="text-zinc-400">{c.sectionName}</span>
        </div>
      </div>
    </a>
  );
}

function Home() {
  const comps = CATALOG.components;
  const free = comps.filter((c) => c.tier === "gratis");
  const live = comps.filter(isLive);
  const featured = ["particle-code", "luxury-showcase", "operations-globe", "clay-piggy-bank", "liquid-tabs", "rocket-success", "honey-drip-button", "smart-home-3d"]
    .map((s) => comps.find((c) => c.slug === s))
    .filter((c): c is Comp => !!c);
  return (
    <>
      <section className="relative overflow-hidden px-[max(4vw,16px)] pt-[clamp(40px,7vw,96px)] pb-[clamp(32px,5vw,64px)]">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,#ff4d2e33,transparent)] blur-2xl" />
        <div className="relative mx-auto max-w-[1280px]">
          <p className="mb-4 inline-flex rounded-full border border-zinc-200 px-3 py-1 text-sm font-semibold text-zinc-500 dark:border-zinc-800">React · Tailwind · TypeScript · Hecho en México</p>
          <h1 className="m-0 max-w-[16ch] font-display text-[clamp(40px,7vw,84px)] leading-[0.95] font-bold tracking-tight text-balance">
            Componentes con peso, luz y <span className="text-chispa">sonido</span>
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg text-zinc-500 dark:text-zinc-400">
            {CATALOG.total} componentes animados en {CATALOG.sections.length} secciones: formularios, botones, cargas, negocio, navegación, dashboards, héroes, tablas, avisos y landing pages. Cada uno trae versión de día y de noche y se pinta con el color de tu marca.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#/componentes" className="inline-flex min-h-12 items-center rounded-full bg-zinc-900 px-6 font-semibold text-white no-underline dark:bg-white dark:text-zinc-900">Ver los {CATALOG.total} componentes</a>
            <a href="#/instalacion" className="inline-flex min-h-12 items-center rounded-full border border-zinc-300 px-6 font-semibold text-inherit no-underline dark:border-zinc-700">Instalación</a>
          </div>
          <dl className="mt-10 grid max-w-[760px] grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [CATALOG.total, "componentes"],
              [free.length, "gratis"],
              [comps.length - free.length, "en Pro"],
              [live.length, "listos en React aquí"],
            ].map(([n, l]) => (
              <div key={l as string} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                <dt className="font-display text-3xl font-bold">{n}</dt>
                <dd className="m-0 text-sm text-zinc-500">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-[max(4vw,16px)] pb-14">
        <div className="mx-auto max-w-[1280px]">
          <h2 className="font-display text-2xl font-bold tracking-tight">Algunos favoritos</h2>
          <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
            {featured.map((c) => <CompCard key={c.slug} c={c} />)}
          </div>
        </div>
      </section>

      <section className="px-[max(4vw,16px)] pb-14">
        <div className="mx-auto grid max-w-[1280px] grid-cols-[repeat(auto-fill,minmax(min(100%,190px),1fr))] gap-3">
          {CATALOG.sections.map((s) => {
            const n = comps.filter((c) => c.section === s.slug).length;
            return (
              <a key={s.slug} href={`#/componentes?s=${s.slug}`} className="rounded-2xl border border-zinc-200 p-4 text-inherit no-underline hover:border-zinc-400 dark:border-zinc-800">
                <span className="text-2xl">{SECTION_ICON[s.slug] ?? "✦"}</span>
                <b className="mt-2 block font-display">{s.name}</b>
                <span className="text-sm text-zinc-500">{n} componentes</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="px-[max(4vw,16px)] pb-20">
        <div className="mx-auto grid max-w-[1280px] gap-4 md:grid-cols-2">
          <div className="rounded-[24px] border border-zinc-200 p-6 dark:border-zinc-800">
            <Tier t="gratis" />
            <h3 className="mt-3 font-display text-2xl font-bold">Gratis, con licencia MIT</h3>
            <p className="text-zinc-500 dark:text-zinc-400">{free.length} componentes de todas las secciones, en el repositorio público. Úsalos en proyectos personales y comerciales.</p>
            <a href={REPO_URL} className="font-semibold text-chispa">Repositorio público →</a>
          </div>
          <div className="rounded-[24px] bg-zinc-900 p-6 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-xs font-bold text-zinc-900">Pro</span>
            <h3 className="mt-3 font-display text-2xl font-bold">Los {CATALOG.total}, y los que vengan</h3>
            <p className="opacity-70">Acceso al repositorio privado con todos los componentes, los prototipos en HTML y cada sección nueva que se publique.</p>
            {PRO_URL ? <a href={PRO_URL} className="font-semibold text-amber-300 dark:text-amber-700">Obtener Pro →</a> : null}
          </div>
        </div>
      </section>
    </>
  );
}

function Catalog() {
  const [q, setQ] = useState("");
  const [sec, setSec] = useState<string>(() => {
    const fromHash = new URLSearchParams(location.hash.split("?")[1] ?? "").get("s");
    return fromHash ?? "all";
  });
  const [tier, setTier] = useState<"all" | "gratis" | "pro">("all");
  const [onlyLive, setOnlyLive] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === "/" && document.activeElement !== search.current) { e.preventDefault(); search.current?.focus(); } };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const shown = useMemo(() => {
    const k = norm(q.trim());
    return CATALOG.components.filter(
      (c) =>
        (sec === "all" || c.section === sec) &&
        (tier === "all" || c.tier === tier) &&
        (!onlyLive || isLive(c)) &&
        (!k || norm([c.title, c.description, c.slug, c.name, ...c.tags].join(" ")).includes(k)),
    );
  }, [q, sec, tier, onlyLive]);
  return (
    <main className="px-[max(4vw,16px)] py-10">
      <div className="mx-auto max-w-[1280px]">
        <h1 className="m-0 font-display text-[clamp(32px,5vw,52px)] font-bold tracking-tight">Componentes</h1>
        <p className="mt-2 text-zinc-500">Busca por nombre, uso o giro de negocio. Atajo: tecla /</p>
        <div className="sticky top-[61px] z-30 -mx-2 mt-5 grid gap-3 rounded-2xl bg-white/90 px-2 py-3 backdrop-blur dark:bg-zinc-950/90">
          <input
            ref={search}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar: login, pago, partículas, 3D, taquería…"
            aria-label="Buscar componentes"
            className="min-h-12 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-base outline-none focus:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-300"
          />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <Pill on={sec === "all"} onClick={() => setSec("all")}>Todas <em className="not-italic opacity-60">{CATALOG.total}</em></Pill>
            {CATALOG.sections.map((s) => (
              <Pill key={s.slug} on={sec === s.slug} onClick={() => setSec(s.slug)}>
                {s.name} <em className="not-italic opacity-60">{CATALOG.components.filter((c) => c.section === s.slug).length}</em>
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill on={tier === "all"} onClick={() => setTier("all")}>Gratis y Pro</Pill>
            <Pill on={tier === "gratis"} onClick={() => setTier("gratis")}>Solo gratis</Pill>
            <Pill on={tier === "pro"} onClick={() => setTier("pro")}>Solo Pro</Pill>
            <label className="ml-1 flex cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
              <input type="checkbox" checked={onlyLive} onChange={(e) => setOnlyLive(e.target.checked)} className="size-4 accent-zinc-900" />
              Solo listos en React
            </label>
            <span className="ml-auto text-sm text-zinc-500" aria-live="polite">{shown.length} resultados</span>
          </div>
        </div>
        {shown.length ? (
          <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-4">
            {shown.map((c) => <CompCard key={c.slug} c={c} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500 dark:border-zinc-700">
            No hay componentes con esos filtros. <button type="button" className="cursor-pointer font-semibold text-chispa underline" onClick={() => { setQ(""); setSec("all"); setTier("all"); setOnlyLive(false); }}>Quitar filtros</button>
          </div>
        )}
      </div>
    </main>
  );
}

function Detail({ slug }: { slug: string }) {
  const c = CATALOG.components.find((x) => x.slug === slug);
  const demo = DEMOS.get(slug);
  const [skin, setSkin] = useState<Skin>(demo?.skin ?? "dia");
  const [accent, setAccent] = useState(demo?.accent ?? SWATCHES[0]);
  useEffect(() => { if (demo) { setSkin(demo.skin); setAccent(demo.accent); } }, [demo]);
  if (!c) return <main className="p-10 text-center">No encontramos ese componente. <a href="#/componentes" className="text-chispa">Ver todos</a></main>;
  const sib = CATALOG.components.filter((x) => x.section === c.section);
  const i = sib.indexOf(c);
  const prev = sib[(i - 1 + sib.length) % sib.length];
  const next = sib[(i + 1) % sib.length];
  const info = PROPS[slug];
  const st = status(c);
  const usage = `import { ${c.name} } from "./chispa/components/${c.slug}/${c.name}";\n\nexport function Ejemplo() {\n  return <${c.name} accent="${demo?.accent ?? "#ff4d2e"}" skin="${demo?.skin ?? "dia"}" />;\n}`;
  const swatches = [demo?.accent ?? SWATCHES[0], ...SWATCHES.filter((x) => x !== demo?.accent)].slice(0, 6);
  return (
    <main className="px-[max(4vw,16px)] py-8">
      <div className="mx-auto max-w-[1180px]">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
          <a href="#/componentes" className="text-inherit">Componentes</a><span>/</span>
          <a href={`#/componentes?s=${c.section}`} className="text-inherit">{c.sectionName}</a>
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="m-0 font-display text-[clamp(30px,4.5vw,48px)] font-bold tracking-tight">{c.title}</h1>
          <Tier t={c.tier} />
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.tone}`}>{st.label}</span>
        </div>
        <p className="mt-2 max-w-[70ch] text-lg text-zinc-500 dark:text-zinc-400">{c.description}</p>

        <div className="mt-6 overflow-hidden rounded-[24px] border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {demo ? (
            <>
              <div className="[&>*]:min-h-[460px]">{demo.render({ accent, skin })}</div>
              <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 p-4 dark:border-zinc-800">
                <div className="flex rounded-xl border border-zinc-200 p-0.5 dark:border-zinc-800">
                  {(["dia", "noche"] as Skin[]).map((s) => (
                    <button key={s} type="button" aria-pressed={skin === s} onClick={() => { setSkin(s); sfx("tick"); }} className="min-h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold text-zinc-500 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900">
                      {s === "dia" ? "Día" : "Noche"}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  {swatches.map((col, k) => (
                    <button key={col} type="button" aria-pressed={accent === col} aria-label={k ? `Color ${k + 1}` : "Color original"} onClick={() => { setAccent(col); sfx("tick"); }} className="size-8 cursor-pointer rounded-full border-[3px] border-white shadow-[0_0_0_1px_#e4e4e7] aria-pressed:shadow-[0_0_0_2px_#18181b] dark:border-zinc-900" style={{ background: col }} />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="relative">
              <img src={preview(c.slug)} alt={`Vista previa de ${c.title}`} className="block max-h-[560px] w-full object-cover" />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white/90 p-4 text-sm shadow-lg backdrop-blur dark:bg-zinc-900/90">
                <span className="font-semibold">
                  {c.tier === "pro" && EDITION === "gratis"
                    ? "Este componente es parte de Chispa UI Pro."
                    : "La versión en React está en camino. La vista previa es del prototipo."}
                </span>
                {c.tier === "pro" && EDITION === "gratis" && PRO_URL ? <a href={PRO_URL} className="font-semibold text-chispa">Obtener Pro →</a> : null}
              </div>
            </div>
          )}
        </div>

        {c.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {c.tags.map((t) => <span key={t} className="rounded-md border border-zinc-200 px-2 py-0.5 text-sm text-zinc-500 dark:border-zinc-800">{t}</span>)}
          </div>
        )}

        {demo && (
          <section className="mt-10 grid gap-4">
            <h2 className="m-0 font-display text-2xl font-bold">Uso</h2>
            <Code code={usage} />
            <p className="m-0 text-sm text-zinc-500">
              Archivos: <code className="font-mono">src/components/{c.slug}/{c.name}.tsx</code> y <code className="font-mono">{c.slug}.css</code>, más <code className="font-mono">src/lib/</code> y <code className="font-mono">src/styles/</code>.
            </p>
          </section>
        )}

        {demo && info && (
          <section className="mt-10">
            <h2 className="m-0 font-display text-2xl font-bold">Props</h2>
            {info.summary && <p className="text-zinc-500">{info.summary}</p>}
            <div className="mt-3 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900">
                  <tr><th className="p-3 font-semibold">Prop</th><th className="p-3 font-semibold">Tipo</th><th className="p-3 font-semibold">Por defecto</th><th className="p-3 font-semibold">Descripción</th></tr>
                </thead>
                <tbody>
                  {info.props.map((p) => (
                    <tr key={p.name} className="border-t border-zinc-200 align-top dark:border-zinc-800">
                      <td className="p-3 font-mono font-semibold whitespace-nowrap">{p.name}{p.optional ? "" : <span className="text-chispa">*</span>}</td>
                      <td className="max-w-[280px] p-3 font-mono text-[12.5px] text-violet-700 dark:text-violet-300">{p.type}</td>
                      <td className="p-3 font-mono text-[12.5px] text-zinc-500">{p.default ?? "—"}</td>
                      <td className="p-3 text-zinc-600 dark:text-zinc-300">{p.doc || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {info.passesHtml && <p className="text-sm text-zinc-500">También acepta los atributos normales de <code className="font-mono">&lt;{info.passesHtml}&gt;</code>.</p>}
          </section>
        )}

        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          <a href={`#/c/${prev.slug}`} className="rounded-2xl border border-zinc-200 p-4 text-inherit no-underline hover:border-zinc-400 dark:border-zinc-800"><small className="text-zinc-500">← Anterior</small><b className="block font-display">{prev.title}</b></a>
          <a href={`#/c/${next.slug}`} className="rounded-2xl border border-zinc-200 p-4 text-right text-inherit no-underline hover:border-zinc-400 dark:border-zinc-800"><small className="text-zinc-500">Siguiente →</small><b className="block font-display">{next.title}</b></a>
        </div>
      </div>
    </main>
  );
}

function Install() {
  const step = (n: number, title: string, body: ReactNode) => (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[48px_minmax(0,1fr)]">
      <span className="grid size-10 place-items-center rounded-full bg-zinc-900 font-display font-bold text-white dark:bg-white dark:text-zinc-900">{n}</span>
      <div className="grid min-w-0 gap-3"><h2 className="m-0 font-display text-xl font-bold">{title}</h2>{body}</div>
    </section>
  );
  return (
    <main className="px-[max(4vw,16px)] py-10">
      <div className="mx-auto grid max-w-[860px] grid-cols-[minmax(0,1fr)] gap-9">
        <div>
          <h1 className="m-0 font-display text-[clamp(32px,5vw,52px)] font-bold tracking-tight">Instalación</h1>
          <p className="mt-2 text-zinc-500">Chispa UI funciona estilo copia y pega: el código queda en tu proyecto y lo puedes cambiar a tu gusto. Necesitas React 19, Tailwind 4 y TypeScript.</p>
        </div>
        {step(1, "Copia las carpetas base", <><p className="m-0 text-zinc-500">Pásalas a tu proyecto, por ejemplo en <code className="font-mono">src/chispa/</code>.</p><Code label="estructura" code={"src/lib/          utilidades compartidas (sonido, confeti, partículas)\nsrc/styles/       estilos base\nsrc/components/   solo los componentes que vayas a usar"} /></>)}
        {step(2, "Importa los estilos base una vez", <><p className="m-0 text-zinc-500">En <code className="font-mono">main.tsx</code> o en el <code className="font-mono">layout.tsx</code> de Next.js.</p><Code code={'import "./chispa/styles/chispa.css";'} /></>)}
        {step(3, "Carga las tipografías", <Code label="html" code={'<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">'} />)}
        {step(4, "Úsalos", <><Code code={'import { SaveButton } from "./chispa/components/save-button/SaveButton";\n\nexport function Guardar() {\n  return <SaveButton accent="#2563eb" skin="noche" onSave={() => fetch("/api/guardar", { method: "POST" })} />;\n}'} /><p className="m-0 text-zinc-500">Todos los componentes aceptan <code className="font-mono">accent</code> (tu color de marca), <code className="font-mono">skin</code> (<code className="font-mono">"dia"</code> o <code className="font-mono">"noche"</code>), <code className="font-mono">className</code> y <code className="font-mono">style</code>. Los que tienen <code className="font-mono">"use client"</code> funcionan en Next.js con App Router.</p></>)}
        {step(5, "Sonido opcional", <><p className="m-0 text-zinc-500">Los sonidos vienen apagados. Enciéndelos cuando la persona lo decida.</p><Code code={'import { setSoundEnabled } from "./chispa/lib/sound";\n\nsetSoundEnabled(true);'} /></>)}
        <section className="rounded-3xl border border-zinc-200 p-6 dark:border-zinc-800">
          <h2 className="m-0 font-display text-xl font-bold">Pruébalos en tu máquina</h2>
          <Code label="bash" code={`git clone ${REPO_URL}.git\ncd ${REPO_URL.split("/").pop()}\nnpm install\nnpm run dev`} />
        </section>
      </div>
    </main>
  );
}

export function Site() {
  const route = useRoute();
  const [head, arg] = [route.split("/")[0], route.split("/").slice(1).join("/")];
  useEffect(() => {
    const c = head === "c" ? CATALOG.components.find((x) => x.slug === arg) : null;
    document.title = c ? `${c.title} · Chispa UI` : head === "componentes" ? "Componentes · Chispa UI" : head === "instalacion" ? "Instalación · Chispa UI" : "Chispa UI";
  }, [head, arg]);
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Header route={route} />
      {head === "componentes" ? <Catalog key={location.hash} /> : head === "c" ? <Detail key={arg} slug={arg} /> : head === "instalacion" ? <Install /> : <Home />}
      <footer className="border-t border-zinc-200 px-[max(4vw,16px)] py-8 text-sm text-zinc-500 dark:border-zinc-800">
        <div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-3">
          <span>Chispa UI · Hecho en México por JuanGH01</span>
          <a href={REPO_URL} className="text-inherit">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
