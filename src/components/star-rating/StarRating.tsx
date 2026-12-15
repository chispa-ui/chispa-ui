"use client";
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { sfx, tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, prefersReducedMotion, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./star-rating.css";

export interface StarRatingResult {
  value: number;
  tags: string[];
}

export interface StarRatingProps extends ChispaBaseProps {
  title?: string;
  subtitle?: string;
  /** Frase para cada nota, de 1 a 5. */
  phrases?: [string, string, string, string, string];
  /** Etiquetas rápidas para cada nota, de 1 a 5. */
  tags?: [string[], string[], string[], string[], string[]];
  /** Envía la calificación. Puede ser asíncrona. */
  onSubmit?: (result: StarRatingResult) => void | Promise<void>;
  onChange?: (value: number) => void;
  labels?: { group?: string; star?: (n: number) => string; submit?: string; again?: string; thanks?: string; thanksText?: (r: StarRatingResult) => string };
}

const PHRASES: [string, string, string, string, string] = ["Muy mal", "Podría mejorar", "Bien", "¡Muy bien!", "¡Excelente!"];
const TAGS: [string[], string[], string[], string[], string[]] = [["Llegó frío", "Tardó mucho", "Incompleto"], ["Tardó", "Poca salsa", "Empaque"], ["Buen sabor", "A tiempo", "Buen precio"], ["Muy rico", "Rápido", "Amables"], ["¡Delicioso!", "Súper rápido", "Bien empacado", "Volvería a pedir"]];
const STAR = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z";

interface Spark { x: number; y: number; vx: number; vy: number; l: number; c: string; r: number }

/** Calificación con estrellas que rebotan y sueltan destellos, frase según la nota y etiquetas rápidas para dar detalle sin escribir. Funciona con las flechas del teclado. */
export function StarRating({ title = "¿Qué tal tu pedido?", subtitle = "Pedido #4821 · Tacos de canasta para 6", phrases = PHRASES, tags = TAGS, onSubmit, onChange, labels = {}, accent = "#f59e0b", skin = "dia", className, style }: StarRatingProps) {
  const L = {
    group: "Calificación", star: (n: number) => `${n} estrella${n > 1 ? "s" : ""}`, submit: "Enviar calificación", again: "Calificar otro pedido", thanks: "¡Gracias por calificar!",
    thanksText: (r: StarRatingResult) => `${r.value} de 5${r.tags.length ? ` · ${r.tags.join(", ")}` : ""}`, ...labels,
  };
  const g = svgId(useId());
  const [val, setVal] = useState(0), [hover, setHover] = useState(0), [picked, setPicked] = useState<string[]>([]), [done, setDone] = useState<StarRatingResult | null>(null), [busy, setBusy] = useState(false), [chipsIn, setChipsIn] = useState(0);
  const root = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), fx = useRef<HTMLCanvasElement>(null), btns = useRef<Array<HTMLButtonElement | null>>([]);
  const sparks = useRef<Spark[]>([]);
  useTilt(root);

  const burstAt = (b: HTMLElement) => {
    const r = b.getBoundingClientRect(), br = box.current!.getBoundingClientRect(), x = r.left - br.left + r.width / 2, y = r.top - br.top + r.height / 2;
    for (let k = 0; k < 16; k++) { const a = Math.random() * 6.283, s = 60 + Math.random() * 120; sparks.current.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, l: 0.7, c: k % 3 ? "#ffd76a" : "#fff3c4", r: 1 + Math.random() * 2.2 }); }
  };
  const set = (n: number) => {
    setVal(n); setPicked([]); setChipsIn(0); onChange?.(n);
    const R = prefersReducedMotion();
    for (let i = 0; i < n; i++) window.setTimeout(() => { const b = btns.current[i]; if (!b) return; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); if (!R) burstAt(b); tone("sine", 700 + i * 140, 0, 0.08, 0.03); }, R ? 0 : i * 70);
    const list = tags[n - 1] ?? [];
    list.forEach((_, i) => window.setTimeout(() => setChipsIn((c) => Math.max(c, i + 1)), R ? 0 : 120 + i * 70));
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault(); const n = Math.max(1, Math.min(5, (val || 0) + (e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1))); set(n); btns.current[n - 1]?.focus();
  };
  const submit = async () => {
    if (done) { setDone(null); setVal(0); setPicked([]); setChipsIn(0); return; }
    if (!val || busy) return;
    const r = { value: val, tags: picked }; setBusy(true); await onSubmit?.(r); setBusy(false); setDone(r); sfx("chime", 1.2);
  };

  useFrameLoop(root, (dt) => {
    const c = fx.current, b = box.current; if (!c || !b) return;
    const r = b.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
    const cx = c.getContext("2d")!; cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, r.width, r.height);
    sparks.current = sparks.current.filter((p) => (p.l -= dt) > 0);
    for (const p of sparks.current) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = Math.min(1, p.l * 2); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
  }, true);

  const shown = hover || val, list = val ? tags[val - 1] ?? [] : [];
  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-star-rating cgS", className)} style={accentVars(accent, { gridTemplateRows: "1fr auto", "--rt-g": `url(#${g})`, ...style } as CSSProperties)}>
      <div ref={box} className={cn("rtBox glr lift", done && "ok")} data-tilt="4">
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd76a" /><stop offset="1" stopColor={accent} /></linearGradient></defs></svg>
        <h4>{title}</h4><p>{subtitle}</p>
        <div className="rtSt" role="radiogroup" aria-label={L.group} onMouseLeave={() => setHover(0)} onKeyDown={key}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} ref={(el) => { btns.current[i - 1] = el; }} type="button" role="radio" aria-checked={i === val} aria-label={L.star(i)} tabIndex={i === (val || 1) ? 0 : -1} className={i <= shown ? "on" : undefined} onClick={() => set(i)} onMouseEnter={() => setHover(i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} strokeLinejoin="round" /></svg>
            </button>
          ))}
        </div>
        <div className="rtW" aria-live="polite">{val ? phrases[val - 1] : " "}</div>
        <div className="rtCh">{list.map((t, i) => <button key={`${val}-${t}`} type="button" className={i < chipsIn ? "in" : undefined} aria-pressed={picked.includes(t)} onClick={() => { setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t])); tone("triangle", 900, 0, 0.04, 0.02); }}>{t}</button>)}</div>
        <canvas ref={fx} className="rtFx" aria-hidden="true" />
        <div className="rtDone" aria-hidden={!done}>
          <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#16a34a" /><path d="M14 25 l7 7 l13 -15" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <b>{L.thanks}</b><span style={{ fontSize: 12, color: "var(--mute)" }}>{done ? L.thanksText(done) : ""}</span>
        </div>
      </div>
      <div className="cgInfo"><button type="button" className="cgGo" disabled={!done && (!val || busy)} onClick={submit}>{done ? L.again : L.submit}</button></div>
    </div>
  );
}
