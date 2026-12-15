"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { accentVars, cn, prefersReducedMotion, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./liquid-tabs.css";

export interface LiquidTab {
  label: string;
  /** Ícono de 24×24 con trazo (se pinta con currentColor). */
  icon?: ReactNode;
  /** Contenido del panel. */
  content: ReactNode;
}

export interface LiquidTabsProps extends ChispaBaseProps {
  tabs?: LiquidTab[];
  /** Pestaña elegida (modo controlado). */
  value?: number;
  /** Pestaña inicial (modo no controlado). */
  defaultValue?: number;
  onChange?: (index: number, tab: LiquidTab) => void;
  labels?: { aria?: string };
}

const Demo = ({ t, d, bars }: { t: string; d: string; bars: number[] }) => (
  <><b>{t}</b><span>{d}</span><div className="bars">{bars.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div></>
);
const DEFAULT_TABS: LiquidTab[] = [
  { label: "Resumen", icon: <path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z" />, content: <Demo t="Resumen semanal" d="Ventas arriba 18% contra la semana pasada. El martes fue tu mejor día." bars={[40, 62, 55, 90, 70, 48, 66]} /> },
  { label: "Equipo", icon: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14c2.2.6 3.5 2.6 3.5 6" /></>, content: <Demo t="Tu equipo" d="Cinco personas activas, dos revisiones pendientes y una entrega para el viernes." bars={[70, 40, 80, 30, 60, 50, 75]} /> },
  { label: "Mensajes", icon: <path d="M4 5h16v11H9l-5 4z" />, content: <Demo t="Bandeja" d="Tres mensajes nuevos: Laura aprobó la propuesta y Diego preguntó por la factura." bars={[20, 35, 30, 60, 85, 55, 40]} /> },
  { label: "Ajustes", icon: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>, content: <Demo t="Preferencias" d="Notificaciones por correo activadas. Tema automático según la hora." bars={[50, 50, 60, 45, 55, 65, 50]} /> },
];

type Box = { l: number; w: number };

/** Pestañas con un indicador líquido: dos gotas viajan a distinta velocidad y se estiran como mercurio al cambiar de pestaña. */
export function LiquidTabs({ tabs = DEFAULT_TABS, value, defaultValue = 0, onChange, labels = {}, accent = "#6d28d9", skin = "dia", className, style }: LiquidTabsProps) {
  const L = { aria: "Vistas del panel", ...labels };
  const id = useId(), u = svgId(id);
  const [inner, setInner] = useState(defaultValue);
  const sel = Math.min(tabs.length - 1, Math.max(0, value ?? inner));
  const [compact, setCompact] = useState(false);
  const root = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), A = useRef<HTMLElement>(null), B = useRef<HTMLElement>(null);
  const btns = useRef<Array<HTMLButtonElement | null>>([]);
  const blob = useRef({ a: { l: 0, w: 0 } as Box, b: { l: 0, w: 0 } as Box, t: { l: 0, w: 0 } as Box });

  const box = (i: number): Box => { const b = btns.current[i]; return b ? { l: b.offsetLeft, w: b.offsetWidth } : { l: 0, w: 0 }; };
  const paint = () => {
    const { a, b } = blob.current;
    if (A.current) { A.current.style.left = `${a.l}px`; A.current.style.width = `${a.w}px`; }
    if (B.current) { B.current.style.left = `${b.l}px`; B.current.style.width = `${b.w}px`; }
  };
  const snap = () => { const t = box(sel); blob.current = { a: { ...t }, b: { ...t }, t }; paint(); };

  // La gota de adelante llega rápido y la de atrás la alcanza: el filtro las funde como líquido.
  useFrameLoop(root, (dt) => {
    const { a, b, t } = blob.current, k1 = 1 - Math.pow(0.0005, dt), k2 = 1 - Math.pow(0.03, dt);
    a.l += (t.l - a.l) * k1; a.w += (t.w - a.w) * k1; b.l += (t.l - b.l) * k2; b.w += (t.w - b.w) * k2; paint();
  });
  useEffect(() => { blob.current.t = box(sel); if (prefersReducedMotion()) snap(); }, [sel]);
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const fit = () => { setCompact(false); requestAnimationFrame(() => { if (bar.current && bar.current.offsetWidth > el.clientWidth - 24) setCompact(true); requestAnimationFrame(snap); }); };
    const ro = new ResizeObserver(fit); ro.observe(el); fit();
    return () => ro.disconnect();
  }, [tabs.length]);

  const go = (i: number, focus = false) => {
    if (i === sel) return;
    setInner(i); tone("sine", 420 + i * 90, 620 + i * 90, 0.12, 0.035);
    if (focus) btns.current[i]?.focus();
    onChange?.(i, tabs[i]);
  };
  const onKey = (e: KeyboardEvent) => {
    const n = tabs.length, m = ({ ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (m === undefined) return; e.preventDefault(); go((m + n) % n, true);
  };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-liquid-tabs cgS", className)} style={accentVars(accent, { "--lq-f": `url(#${u}f)`, ...style } as CSSProperties)}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id={`${u}f`}><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" /><feComposite in="SourceGraphic" in2="g" operator="atop" /></filter>
      </svg>
      <div ref={bar} className={cn("lqBar", compact && "cp")} role="tablist" aria-label={L.aria} onKeyDown={onKey}>
        <div className="lqGoo" aria-hidden="true"><i ref={A} /><i ref={B} /></div>
        {tabs.map((t, i) => (
          <button key={t.label + i} ref={(el) => { btns.current[i] = el; }} type="button" role="tab" id={`${id}t${i}`} aria-controls={`${id}p${i}`} aria-selected={i === sel} aria-label={compact ? t.label : undefined}
            tabIndex={i === sel ? 0 : -1} onClick={() => go(i)}>
            {t.icon && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <div className="lqPn">
        {tabs.map((t, i) => (
          <div key={t.label + i} className="lqPg" role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`} hidden={i !== sel} style={{ transform: i === sel ? "translateX(0)" : `translateX(${(i < sel ? -1 : 1) * 40}px)` }}>
            {t.content}
          </div>
        ))}
      </div>
    </div>
  );
}
