"use client";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { sfx, tone } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./scramble-menu.css";

export interface ScrambleItem {
  label: string;
  href?: string;
  /** Degradado de la miniatura. */
  colors?: [string, string];
  /** Miniatura propia (100×128). */
  preview?: ReactNode;
}

export interface ScrambleMenuProps extends ChispaBaseProps {
  items?: ScrambleItem[];
  /** Pie izquierdo (marca). */
  brand?: ReactNode;
  /** Ciudad del reloj del pie; null para ocultarlo. */
  city?: string | null;
  onSelect?: (index: number, item: ScrambleItem) => void;
  labels?: { current?: (l: string) => string; aria?: string };
}

const DEFAULT_ITEMS: ScrambleItem[] = [
  { label: "Proyectos", colors: ["#ff5f6d", "#ffc371"] }, { label: "Estudio", colors: ["#4facfe", "#00f2fe"] }, { label: "Laboratorio", colors: ["#43e97b", "#38f9d7"] },
  { label: "Diario", colors: ["#a18cd1", "#fbc2eb"] }, { label: "Contacto", colors: ["#f6d365", "#fda085"] },
];
const SHAPES: ReactNode[] = [
  <><rect x="18" y="20" width="64" height="64" fill="#fff4" /><rect x="30" y="92" width="40" height="6" fill="#fff8" /></>,
  <><circle cx="50" cy="52" r="30" fill="#fff4" /><circle cx="50" cy="52" r="14" fill="#fff8" /></>,
  <><path d="M20 100 L50 28 L80 100Z" fill="#fff5" /><circle cx="50" cy="70" r="8" fill="#fff" /></>,
  <>{[0, 1, 2, 3, 4].map((k) => <rect key={k} x="18" y={24 + k * 16} width={64 - k * 8} height="6" rx="3" fill="#fff8" />)}</>,
  <><path d="M16 38 H84 V92 H16Z" fill="#fff5" /><path d="M16 38 L50 66 L84 38" fill="none" stroke="#fff" strokeWidth="4" /></>,
];
const GLYPHS = "!<>-_\\/[]{}—=+*^?#ÑÁ@$%&";
const clock = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

/** Las letras de una palabra se barajan con símbolos y se acomodan de una en una. */
function Scramble({ text, run }: { text: string; run: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const s = el.current; if (!s || !run) return;
    if (prefersReducedMotion()) { s.textContent = text; return; }
    const q = [...text].map((c, i) => ({ to: c, s: Math.floor(Math.random() * 8) + i * 1.5, e: Math.floor(Math.random() * 10) + 12 + i * 1.5 }));
    let f = 0, raf = 0;
    const tick = () => {
      let done = 0; s.replaceChildren();
      q.forEach((x) => {
        if (f >= x.e) { s.append(x.to); done++; }
        else if (f >= x.s) { const g = document.createElement("span"); g.style.opacity = ".55"; g.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; s.append(g); }
        else s.append(x.to);
      });
      f++; if (done < q.length) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); s.textContent = text; };
  }, [run, text]);
  return <span ref={el} className="t" aria-hidden="true">{text}</span>;
}

/** Menú editorial con letras que se barajan al pasar el cursor y una pila de miniaturas que pone arriba la de la sección señalada. */
export function ScrambleMenu({ items = DEFAULT_ITEMS, brand = "Estudio Brillo ©2026", city = "CDMX", onSelect, labels = {}, accent = "#e11d48", skin = "dia", className, style }: ScrambleMenuProps) {
  const L = { current: (l: string) => `Sección: ${l}`, aria: "Menú principal", ...labels };
  const u = svgId(useId());
  const [top, setTop] = useState(0), [sel, setSel] = useState(-1), [runs, setRuns] = useState<number[]>(() => items.map(() => 0)), [time, setTime] = useState("");
  useEffect(() => { setTime(clock()); const id = window.setInterval(() => setTime(clock()), 30000); return () => clearInterval(id); }, []);
  const n = items.length;

  const hover = (i: number) => { setRuns((r) => { const c = [...r]; c[i] = (c[i] ?? 0) + 1; return c; }); if (top !== i) { setTop(i); tone("triangle", 500 + i * 60, 0, 0.03, 0.015); } };
  const pick = (e: MouseEvent, i: number) => { if (!items[i].href) e.preventDefault(); setSel(i); sfx("pop", 0.6); onSelect?.(i, items[i]); };

  return (
    <div data-skin={skin} className={cn("ch ch-scramble-menu cgS", className)} style={accentVars(accent, style)}>
      <div className="bjW">
        <ol className="bjL" aria-label={L.aria}>
          {items.map((it, i) => (
            <li key={it.label + i}>
              <a href={it.href ?? "#"} aria-label={it.label} aria-current={i === sel ? "page" : undefined} onPointerEnter={() => hover(i)} onFocus={() => hover(i)} onClick={(e) => pick(e, i)}>
                <sup aria-hidden="true">{String(i + 1).padStart(2, "0")}</sup><Scramble text={it.label} run={runs[i] ?? 0} />
              </a>
            </li>
          ))}
        </ol>
        <div className="bjSt" aria-hidden="true">
          {items.map((it, i) => {
            const d = (i - top + n) % n, [a, b] = it.colors ?? ["#ff5f6d", "#ffc371"];
            return (
              <div key={it.label + i} style={{ zIndex: 10 - d, transform: d === 0 ? "rotate(0deg) translate(0,0)" : `rotate(${(d % 2 ? 1 : -1) * d * 3}deg) translate(${d * 6}px,${d * -6}px) scale(${1 - d * 0.04})`, filter: d ? `brightness(${1 - d * 0.08})` : "none" }}>
                {it.preview ?? <svg viewBox="0 0 100 128"><defs><linearGradient id={`${u}${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect width="100" height="128" fill={`url(#${u}${i})`} />{SHAPES[i % SHAPES.length]}</svg>}
                <small>{it.label.toUpperCase()}</small>
              </div>
            );
          })}
        </div>
      </div>
      <div className="bjFt"><span>{brand}</span><span aria-live="polite">{sel >= 0 ? L.current(items[sel].label) : city ? `${city} · ${time}` : ""}</span></div>
    </div>
  );
}
