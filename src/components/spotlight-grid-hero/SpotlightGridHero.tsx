"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { fmt, useCountUp } from "../../lib/dash";
import { acOf } from "../../lib/scope";
import { sfx, tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { accentVars, cn, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "../../styles/dash.css";
import "../../styles/s7.css";
import "./spotlight-grid-hero.css";

export interface SpotlightStat {
  label: string;
  /** Un número se anima al aparecer; un texto se muestra tal cual. */
  value: number | string;
  note?: string;
}

export interface SpotlightGridHeroProps extends ChispaBaseProps {
  status?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Comando que se puede copiar. Vacío para ocultarlo. */
  command?: string;
  stats?: SpotlightStat[];
  /** Si el primer número sube solo cada tanto (contador en vivo). */
  live?: boolean;
  /** Separación de la rejilla en px. */
  gap?: number;
  labels?: { copy?: string; copied?: string };
}

const STATS: SpotlightStat[] = [{ label: "Despliegues hoy", value: 18420, note: "+12%" }, { label: "Tiempo medio", value: "38 s", note: "−6 s" }, { label: "Disponibilidad", value: "99.99%", note: "30 días" }];

function Stat({ s, i, live }: { s: SpotlightStat; i: number; live: boolean }) {
  const ref = useRef<HTMLElement>(null), base = typeof s.value === "number" ? s.value : 0;
  const [v, setV] = useState(base);
  useEffect(() => setV(base), [base]);
  useEffect(() => {
    if (!live || typeof s.value !== "number") return;
    const id = window.setInterval(() => { if (!document.hidden) setV((x) => x + 1 + ((Math.random() * 4) | 0)); }, 1800);
    return () => clearInterval(id);
  }, [live, s.value]);
  const n = useCountUp(ref, v, 900);
  return <div className="rjCard" style={{ ["--i" as string]: i }}><small>{s.label}</small><b ref={ref}>{typeof s.value === "number" ? fmt(Math.round(n)) : s.value}</b>{s.note && <span>{s.note}</span>}</div>;
}

/** Héroe con una rejilla de puntos en lienzo que se ilumina con el color de marca bajo una linterna que sigue al cursor; cada clic lanza una onda que levanta los puntos. Trae insignia de estado, comando con botón de copiar y métricas con un haz de luz que recorre su borde. */
export function SpotlightGridHero({
  status = "Todos los sistemas funcionando", title = "Despliega en segundos, no en semanas",
  subtitle = "Rejilla de puntos que se enciende bajo una linterna que sigue al cursor. Haz clic para lanzar una onda.",
  command = "npx chispa init mi-app", stats = STATS, live = true, gap = 22, labels = {}, accent = "#10b981", skin = "dia", className, style,
}: SpotlightGridHeroProps) {
  const L = { copy: "Copiar", copied: "¡Copiado!", ...labels };
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const st = useRef({ W: 0, H: 0, mx: -999, my: -999, sx: -999, sy: -999, waves: [] as { x: number; y: number; r: number }[], ac: [0, 0, 0] });

  useEffect(() => {
    const el = root.current!, c = cv.current!, s = st.current;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); s.W = el.clientWidth; s.H = el.clientHeight; c.width = s.W * d; c.height = s.H * d; c.getContext("2d")!.setTransform(d, 0, 0, d, 0, 0); };
    const col = () => { const h = acOf(el).replace("#", ""), n = parseInt(h.length === 3 ? [...h].map((x) => x + x).join("") : h.slice(0, 6), 16) || 0; s.ac = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    size(); col();
    const ro = new ResizeObserver(size); ro.observe(el);
    const mo = new MutationObserver(col); mo.observe(el, { attributes: true, attributeFilter: ["style"] });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);

  useFrameLoop(root, (dt, t) => {
    const s = st.current, c = cv.current, el = root.current;
    if (!c || !el || !s.W) return;
    const g = c.getContext("2d")!, night = el.dataset.skin === "noche", { W, H, ac } = s;
    g.clearRect(0, 0, W, H);
    if (s.mx < -900) { s.sx = W * (0.5 + 0.32 * Math.cos(t * 0.5)); s.sy = H * (0.45 + 0.25 * Math.sin(t * 0.7)); } else { s.sx += (s.mx - s.sx) * Math.min(1, dt * 8 || 1); s.sy += (s.my - s.sy) * Math.min(1, dt * 8 || 1); }
    const diag = Math.hypot(W, H);
    s.waves = s.waves.filter((w) => (w.r += dt * 520) < diag);
    const R = Math.max(150, W * 0.22), base = night ? "255,255,255" : "15,20,30";
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
      let k = Math.max(0, 1 - Math.hypot(x - s.sx, y - s.sy) / R), lift = 0;
      for (const w of s.waves) { const d = Math.abs(Math.hypot(x - w.x, y - w.y) - w.r); if (d < 34) { const f = (1 - d / 34) * (1 - w.r / diag); lift += f; k = Math.max(k, f); } }
      g.fillStyle = k > 0.02 ? `rgba(${ac[0]},${ac[1]},${ac[2]},${(0.25 + k * 0.75).toFixed(3)})` : `rgba(${base},${night ? 0.11 : 0.13})`;
      g.beginPath(); g.arc(x, y - lift * 5, 1 + k * 1.6 + lift * 1.5, 0, 6.283); g.fill();
    }
    const rg = g.createRadialGradient(s.sx, s.sy, 0, s.sx, s.sy, R * 1.4);
    rg.addColorStop(0, `rgba(${ac[0]},${ac[1]},${ac[2]},${night ? 0.14 : 0.08})`); rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }, true);

  const pos = (e: React.PointerEvent) => { const b = root.current!.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const copy = () => { navigator.clipboard?.writeText(command).catch(() => {}); setCopied(true); sfx("tick"); window.setTimeout(() => setCopied(false), 1400); };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-spotlight-grid-hero dsh s7", className)} style={accentVars(accent, style)}
      onPointerMove={(e) => { const [x, y] = pos(e); st.current.mx = x; st.current.my = y; }}
      onPointerLeave={() => { st.current.mx = st.current.my = -999; }}
      onPointerDown={(e) => { if ((e.target as Element).closest("button")) return; const [x, y] = pos(e); st.current.waves.push({ x, y, r: 0 }); tone("sine", 180, 90, 0.35, 0.08); }}>
      <canvas ref={cv} className="rjC" aria-hidden="true" />
      <div className="rjH">
        {status && <span className="rjE glass"><i />{status}</span>}
        <h2 className="rjT">{title}</h2>
        {subtitle && <p className="rjP">{subtitle}</p>}
        {command && <div className="rjCmd glass"><span><b>$</b> {command}</span><button type="button" className="rjCp" onClick={copy}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg><span aria-live="polite">{copied ? L.copied : L.copy}</span></button></div>}
        {stats.length > 0 && <div className="rjK">{stats.map((s, i) => <Stat key={s.label} s={s} i={i} live={live && i === 0} />)}</div>}
      </div>
    </div>
  );
}
