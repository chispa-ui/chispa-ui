"use client";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { accentVars, cn, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./spotlight-bento.css";

export interface BentoTile {
  /** Contenido de la tarjeta. Atajos animados: un elemento con data-count="84250" cuenta hasta ese número, un trazo con data-gauge="98" se llena hasta ese porcentaje y los hijos de data-blink parpadean. */
  content: ReactNode;
  /** Ocupa dos filas. */
  big?: boolean;
  /** Nombre accesible del botón. */
  label?: string;
  onClick?: () => void;
}

export interface SpotlightBentoProps extends ChispaBaseProps {
  tiles?: BentoTile[];
  /** Formato de los números de data-count. */
  formatCount?: (n: number) => string;
  labels?: { aria?: string };
}

const spark = [8, 14, 11, 20, 17, 26, 22, 31, 28, 38], pts = spark.map((v, i) => `${i * 13},${44 - v}`).join(" ");
const Chart = () => {
  const u = svgId(useId());
  return (
    <svg viewBox="0 0 117 46" aria-hidden="true">
      <defs><linearGradient id={`${u}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--ac)" stopOpacity=".45" /><stop offset="1" stopColor="var(--ac)" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,46 ${pts} 117,46`} fill={`url(#${u}g)`} />
      <polyline points={pts} fill="none" stroke="var(--ac)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="117" cy="6" r="3.5" fill="var(--ac)"><animate attributeName="r" values="3;6;3" dur="1.6s" repeatCount="indefinite" /></circle>
    </svg>
  );
};
const DEFAULT_TILES: BentoTile[] = [
  { big: true, label: "Analíticas", content: <><span><b>Analíticas</b><br /><small>Ingresos del mes</small></span><span className="btK" data-count="84250">$0</span><Chart /></> },
  { label: "Equipo", content: <><b>Equipo</b><span className="btAv">{[["#f472b6", "#db2777"], ["#60a5fa", "#2563eb"], ["#fbbf24", "#d97706"], ["#34d399", "#059669"]].map(([a, b]) => <i key={a} style={{ "--a": a, "--b": b } as CSSProperties} />)}</span><small>4 en línea</small></> },
  { label: "Velocidad", content: <><b>Velocidad</b><svg viewBox="0 0 60 34" aria-hidden="true"><path d="M6 30 A24 24 0 0 1 54 30" fill="none" stroke="#8882" strokeWidth="6" strokeLinecap="round" /><path data-gauge="98" d="M6 30 A24 24 0 0 1 54 30" fill="none" stroke="var(--ac)" strokeWidth="6" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" /></svg><small>98 / 100</small></> },
  { label: "Seguridad", content: <><b>Seguridad</b><svg viewBox="0 0 60 34" aria-hidden="true"><rect x="20" y="14" width="20" height="16" rx="4" fill="var(--ac)" /><path d="M24 14 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="var(--ac)" strokeWidth="3" /><circle cx="30" cy="22" r="2.4" fill="#07080c" /></svg><small>Cifrado de punta a punta</small></> },
  { label: "Integraciones", content: <><b>Integraciones</b><svg viewBox="0 0 60 34" data-blink="" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={8 + (i % 5) * 11} cy={10 + Math.floor(i / 5) * 14} r="4" fill="var(--ac)" opacity=".25" />)}</svg><small>+40 conectores</small></> },
];

/** Cuadrícula bento con reflector: una luz del color de marca recorre los bordes y sigue al cursor; las tarjetas traen números que cuentan, medidores y gráficas vivas. */
export function SpotlightBento({ tiles = DEFAULT_TILES, formatCount = (n) => "$" + Math.round(n).toLocaleString("es-MX"), labels = {}, accent = "#22d3ee", skin = "noche", className, style }: SpotlightBentoProps) {
  const L = { aria: "Secciones del producto", ...labels };
  const root = useRef<HTMLDivElement>(null), grid = useRef<HTMLElement>(null);
  const st = useRef({ auto: true, at: 0, blink: 0, t0: 0 });
  const fmt = useRef(formatCount); fmt.current = formatCount;

  const put = (x: number, y: number) => {
    grid.current?.querySelectorAll<HTMLElement>(".btT").forEach((t) => { const r = t.getBoundingClientRect(); t.style.setProperty("--mx", `${x - r.left}px`); t.style.setProperty("--my", `${y - r.top}px`); });
  };
  useEffect(() => { st.current.t0 = 0; }, [tiles]);

  useFrameLoop(root, (dt, t) => {
    const s = st.current, g = grid.current; if (!g) return;
    if (!s.t0) s.t0 = t || 1e-6;
    const el = t - s.t0;
    if (s.auto) { s.at += dt; const r = g.getBoundingClientRect(); put(r.left + r.width * (0.5 + 0.42 * Math.cos(s.at * 0.7)), r.top + r.height * (0.5 + 0.4 * Math.sin(s.at * 1.1))); }
    g.querySelectorAll<HTMLElement>("[data-count]").forEach((c) => { const to = Number(c.dataset.count), v = dt === 0 ? to : Math.min(to, el * 60000); c.textContent = fmt.current(v); });
    g.querySelectorAll<SVGPathElement>("[data-gauge]").forEach((p) => { const to = Number(p.dataset.gauge); p.style.strokeDashoffset = (100 - (dt === 0 ? to : Math.min(to, (el % 6) * 40))).toFixed(1); });
    s.blink += dt;
    if (s.blink > 0.25) { s.blink = 0; g.querySelectorAll("[data-blink]>*").forEach((d) => d.setAttribute("opacity", Math.random() < 0.35 ? "1" : ".25")); }
  }, true);

  const press = (el: HTMLElement, tile: BentoTile) => { tone("sine", 640, 980, 0.1, 0.03); el.animate([{ transform: "scale(1)" }, { transform: "scale(.97)" }, { transform: "scale(1)" }], { duration: 260 }); tile.onClick?.(); };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-spotlight-bento cgS", className)} style={accentVars(accent, style)}>
      <nav ref={grid} className="btG" aria-label={L.aria}
        onPointerMove={(e) => { st.current.auto = false; put(e.clientX, e.clientY); }} onPointerLeave={() => { st.current.auto = true; }}
        onFocus={(e) => { const t = (e.target as HTMLElement).closest(".btT"); if (!t) return; st.current.auto = false; const r = t.getBoundingClientRect(); put(r.left + r.width / 2, r.top + r.height / 2); }}
        onBlur={() => { st.current.auto = true; }}>
        {tiles.map((t, i) => (
          <button key={i} type="button" className={cn("btT", t.big && "big")} aria-label={t.label} onClick={(e) => press(e.currentTarget, t)}>{t.content}</button>
        ))}
      </nav>
    </div>
  );
}
