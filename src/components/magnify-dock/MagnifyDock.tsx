"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { tone } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./magnify-dock.css";

export interface DockItem {
  label: string;
  /** Dibujo blanco del ícono dentro de un viewBox de 48×48 (trazos con stroke). */
  glyph?: ReactNode;
  /** Degradado del ícono, de arriba abajo. */
  colors?: [string, string];
  /** Sustituye todo el ícono (imagen, componente…). */
  icon?: ReactNode;
}

export interface MagnifyDockProps extends ChispaBaseProps {
  items?: DockItem[];
  /** App abierta al inicio. */
  defaultValue?: number;
  onSelect?: (index: number, item: DockItem) => void;
  /** Contenido de la ventana de arriba; sin él se muestra la app abierta. */
  children?: ReactNode;
  /** Oculta la ventana de ejemplo y deja solo el dock. */
  hideWindow?: boolean;
  labels?: { hint?: string; opened?: (label: string) => string; aria?: string };
}

const DEFAULT_ITEMS: DockItem[] = [
  { label: "Inicio", colors: ["#60a5fa", "#2563eb"], glyph: <path d="M14 24 L24 15 L34 24 V34 H14Z" fill="none" /> },
  { label: "Correo", colors: ["#fca5a5", "#e11d48"], glyph: <><rect x="13" y="16" width="22" height="16" rx="2" fill="none" /><path d="M13 18 L24 26 L35 18" fill="none" /></> },
  { label: "Calendario", colors: ["#fde68a", "#f59e0b"], glyph: <><rect x="13" y="15" width="22" height="20" rx="3" fill="none" /><path d="M13 21 H35" /><circle cx="24" cy="28" r="2" stroke="none" /></> },
  { label: "Fotos", colors: ["#c4b5fd", "#7c3aed"], glyph: <><circle cx="20" cy="20" r="4" fill="none" /><path d="M13 33 L21 25 L26 30 L30 26 L35 33Z" stroke="none" /></> },
  { label: "Notas", colors: ["#fef08a", "#eab308"], glyph: <><path d="M16 15 H32 V33 H16Z" fill="none" /><path d="M19 21 H29 M19 25 H29 M19 29 H25" /></> },
  { label: "Música", colors: ["#f9a8d4", "#db2777"], glyph: <><path d="M21 31 V17 L33 15 V29" fill="none" /><circle cx="18" cy="31" r="3" stroke="none" /><circle cx="30" cy="29" r="3" stroke="none" /></> },
  { label: "Ajustes", colors: ["#cbd5e1", "#64748b"], glyph: <><circle cx="24" cy="24" r="5" fill="none" /><path d="M24 12 V16 M24 32 V36 M12 24 H16 M32 24 H36 M15.5 15.5 L18.4 18.4 M29.6 29.6 L32.5 32.5 M15.5 32.5 L18.4 29.6 M29.6 18.4 L32.5 15.5" /></> },
];

/** Dock con lupa: los íconos crecen al acercar el cursor, rebotan al abrirse y muestran su nombre. Se recorre con flechas. */
export function MagnifyDock({ items = DEFAULT_ITEMS, defaultValue = 0, onSelect, children, hideWindow = false, labels = {}, accent = "#2563eb", skin = "dia", className, style }: MagnifyDockProps) {
  const L = { hint: "Acerca el cursor al dock", opened: (l: string) => `Abriste ${l}`, aria: "Aplicaciones", ...labels };
  const u = svgId(useId());
  const [sel, setSel] = useState(defaultValue);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null);
  const px = useRef<number | null>(null);

  // Lupa: el tamaño de cada ícono depende de qué tan cerca está el cursor (se calcula fuera de React para que vaya fluido).
  const mag = () => {
    const st = root.current, b = bar.current; if (!st || !b) return;
    const btns = [...b.children] as HTMLElement[], B = Math.max(30, Math.min(48, (st.clientWidth - 50) / Math.max(1, btns.length) - 6));
    b.style.height = `${B + 16}px`;
    btns.forEach((el) => {
      let s = 1;
      if (px.current !== null) { const r = el.getBoundingClientRect(), d = Math.abs(px.current - (r.left + r.width / 2)); s = 1 + 0.75 * Math.max(0, Math.cos(Math.min(Math.PI / 2, ((d / 110) * Math.PI) / 2))); }
      el.style.width = el.style.height = `${(B * s).toFixed(1)}px`;
    });
  };
  useEffect(() => {
    const ro = new ResizeObserver(() => mag()); if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, [items.length]);

  const open = (i: number, el: HTMLButtonElement) => {
    el.classList.remove("bnc"); void el.offsetWidth; if (!prefersReducedMotion()) el.classList.add("bnc");
    setSel(i); setTouched(true); tone("sine", 700, 1100, 0.12, 0.04); onSelect?.(i, items[i]);
  };
  const onKey = (e: KeyboardEvent) => {
    const btns = [...(bar.current?.children ?? [])] as HTMLElement[], i = btns.indexOf(document.activeElement as HTMLElement); if (i < 0) return;
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { e.preventDefault(); btns[(i + d + btns.length) % btns.length].focus(); }
  };
  const near = (x: number | null) => { px.current = x; requestAnimationFrame(mag); };
  const cur = items[sel];

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-magnify-dock cgS", className)} style={accentVars(accent, style)}>
      {!hideWindow && (
        <div className="dkWin">
          {children ?? <><b>{cur?.label}</b><span aria-live="polite">{touched && cur ? L.opened(cur.label) : L.hint}</span><i style={{ width: "80%" }} /><i style={{ width: "60%" }} /><i style={{ width: "70%" }} /></>}
        </div>
      )}
      <nav ref={bar} className="dkBar" aria-label={L.aria} onKeyDown={onKey}
        onPointerMove={(e) => { if (e.pointerType !== "touch") near(e.clientX); }} onPointerLeave={() => near(null)}
        onFocus={(e) => { const r = (e.target as HTMLElement).getBoundingClientRect(); near(r.left + r.width / 2); }} onBlur={() => near(null)}>
        {items.map((it, i) => {
          const [a, b] = it.colors ?? ["#cbd5e1", "#64748b"];
          return (
            <button key={it.label + i} type="button" aria-label={it.label} aria-current={i === sel ? "page" : undefined} className={i === sel ? "on" : undefined} onClick={(e) => open(i, e.currentTarget)}>
              {it.icon ?? (
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <defs><linearGradient id={`${u}${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
                  <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${u}${i})`} /><rect x="2" y="2" width="44" height="22" rx="12" fill="#fff" opacity=".14" />
                  <g fill="#fff" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{it.glyph}</g>
                </svg>
              )}
              <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
