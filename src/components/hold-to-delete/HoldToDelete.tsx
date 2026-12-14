"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, rnd, type ChispaBaseProps } from "../../lib/utils";
import "./hold-to-delete.css";

export interface HoldToDeleteProps extends ChispaBaseProps {
  /** Nombre de lo que se elimina. */
  itemName?: string;
  /** Detalle debajo del nombre. */
  itemMeta?: string;
  /** Milisegundos que hay que mantener presionado. */
  holdMs?: number;
  /** Segundos para deshacer antes de que sea definitivo. */
  undoSeconds?: number;
  /** Se llama cuando pasa el tiempo de deshacer: aquí se borra de verdad. */
  onDelete?: () => void;
  /** Se llama al terminar de mantener presionado (antes de que pase el tiempo de deshacer). */
  onHoldComplete?: () => void;
  onUndo?: () => void;
  labels?: { hold?: string; holding?: string; done?: string; note?: string; deleted?: string; forever?: string; undo?: string; aria?: (name: string) => string };
}

/** Para acciones peligrosas: se mantiene presionado, el color avanza invirtiendo el texto, tiembla al final y deja un aviso con deshacer y cuenta regresiva. */
export function HoldToDelete({ itemName = "Proyecto Aurora", itemMeta = "24 archivos · 1.2 GB · editado hace 2 h", holdMs = 1300, undoSeconds = 5, onDelete, onHoldComplete, onUndo, labels = {}, accent = "#e5484d", skin = "dia", className, style }: HoldToDeleteProps) {
  const L = { hold: "Mantén para eliminar", holding: "Sigue presionando…", done: "Eliminado", note: "Evita borrar por accidente", deleted: "Proyecto eliminado", forever: "Eliminado para siempre", undo: "Deshacer", aria: (n: string) => `Mantén presionado para eliminar ${n}`, ...labels };
  const btn = useRef<HTMLButtonElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(L.hold);
  const [toast, setToast] = useState<"" | "undo" | "forever">("");
  const s = useRef({ p: 0, holding: false, raf: 0, last: 0, done: false, timer: 0, tick: 0, alive: true });
  const cb = useRef({ onDelete, onHoldComplete, onUndo, holdMs, undoSeconds, L });
  cb.current = { onDelete, onHoldComplete, onUndo, holdMs, undoSeconds, L };
  useEffect(() => () => { const v = s.current; v.alive = false; cancelAnimationFrame(v.raf); cancelAnimationFrame(v.timer); }, []);

  const paint = () => {
    const v = s.current, b = btn.current!;
    b.style.setProperty("--p", (v.p * 100).toFixed(1) + "%");
    if (pct.current) pct.current.textContent = Math.round(v.p * 100) + "%";
    const j = v.p > 0.7 && v.holding && !prefersReducedMotion() ? (v.p - 0.7) * 10 : 0;
    b.style.transform = j ? `translateX(${rnd(-j, j).toFixed(2)}px)` : "";
  };
  const restore = (sound: boolean) => {
    const v = s.current;
    cancelAnimationFrame(v.timer);
    v.done = false; v.p = 0; paint();
    row.current?.getAnimations().forEach((a) => a.cancel());
    row.current?.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 400 });
    setText(cb.current.L.hold);
    if (ring.current) ring.current.style.strokeDashoffset = "0";
    if (sound) sfx("pop");
  };
  const finish = async () => {
    const v = s.current, r = row.current!;
    v.raf = 0; v.holding = false; v.done = true;
    btn.current!.style.transform = "";
    navigator.vibrate?.(40);
    sfx("clunk");
    setText(cb.current.L.done);
    cb.current.onHoldComplete?.();
    const h = r.offsetHeight;
    await r.animate([{ height: h + "px", opacity: 1, transform: "none" }, { height: h + "px", opacity: 0, transform: "translateX(40px)", offset: 0.5 }, { height: "0px", opacity: 0, transform: "translateX(40px)" }], { duration: prefersReducedMotion() ? 10 : 520, easing: "ease-in", fill: "forwards" }).finished;
    if (!v.alive) return;
    setToast("undo");
    const t0 = performance.now(), T = cb.current.undoSeconds * 1000;
    const tick = (n: number) => {
      if (!v.alive) return;
      const k = Math.min(1, (n - t0) / T);
      if (ring.current) ring.current.style.strokeDashoffset = (56.5 * k).toFixed(1);
      if (k < 1 && v.done) v.timer = requestAnimationFrame(tick);
      else if (v.done) {
        setToast("forever");
        cb.current.onDelete?.();
        setTimeout(() => { if (!v.alive) return; setToast(""); restore(false); }, 1800);
      }
    };
    v.timer = requestAnimationFrame(tick);
  };
  const loop = (n: number) => {
    const v = s.current, H = cb.current.holdMs, dt = n - v.last;
    v.last = n;
    v.p = Math.max(0, Math.min(1, v.p + (v.holding ? dt / H : -dt / (H / 2.5))));
    paint();
    if (v.holding && n - v.tick > 110) { v.tick = n; sfx("tick"); }
    if (v.p >= 1 && v.holding) { void finish(); return; }
    if (v.p > 0 || v.holding) v.raf = requestAnimationFrame(loop);
    else { v.raf = 0; setText(cb.current.L.hold); }
  };
  const start = () => { const v = s.current; if (v.done) return; v.holding = true; setText(cb.current.L.holding); if (!v.raf) { v.last = performance.now(); v.raf = requestAnimationFrame(loop); } };
  const stop = () => { const v = s.current; v.holding = false; if (!v.raf && v.p > 0) { v.last = performance.now(); v.raf = requestAnimationFrame(loop); } };

  const Trash = () => <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <div data-skin={skin} className={cn("ch ch-hold-to-delete", className)} style={accentVars(accent, style)}>
      <div className="hdC">
        <div ref={row} className="hdRow">
          <span className="ic"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" strokeWidth="2" /></svg></span>
          <div><b>{itemName}</b><span>{itemMeta}</span></div>
        </div>
        <button
          ref={btn}
          type="button"
          className="hdBtn"
          aria-label={L.aria(itemName)}
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); start(); }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); start(); } }}
          onKeyUp={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stop(); } }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span className="bs"><span className="lb"><Trash /><span className="tx">{text}</span></span></span>
          <span className="fl" aria-hidden="true"><span className="lb"><Trash /><span className="tx">{text}</span></span></span>
        </button>
        <div className="hdMeta"><span>{L.note}</span><span ref={pct}>0%</span></div>
      </div>
      <div className={cn("hdToast", toast && "on")} role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" /><circle ref={ring} cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="56.5" strokeDashoffset="0" /></svg>
        <span>{toast === "forever" ? L.forever : L.deleted}</span>
        {toast === "undo" && <button type="button" onClick={() => { setToast(""); restore(true); cb.current.onUndo?.(); }}>{L.undo}</button>}
      </div>
    </div>
  );
}
