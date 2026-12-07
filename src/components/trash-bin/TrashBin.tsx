"use client";
import { useEffect, useId, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { burst } from "../../lib/burst";
import { sfx } from "../../lib/sound";
import { accentVars, centerIn, cn, prefersReducedMotion, sleep, svgId, type ChispaBaseProps } from "../../lib/utils";
import "./trash-bin.css";

export interface TrashFile {
  name: string;
  /** Texto del tamaño, por ejemplo "1.2 MB". */
  size: string;
  /** Etiqueta del ícono, por ejemplo "PDF". */
  type: string;
  /** Color del ícono. */
  color: string;
  /** Color del papel arrugado dentro del bote. */
  tint: string;
}

export interface TrashBinProps extends ChispaBaseProps {
  files?: TrashFile[];
  /** Se llama cuando un archivo entra al bote. */
  onDelete?: (file: TrashFile, index: number) => void;
  /** Se llama al pulsar Deshacer. */
  onRestore?: (file: TrashFile, index: number) => void;
  /** Se llama cuando el bote se vacía (todos los archivos dentro). */
  onEmpty?: (files: TrashFile[]) => void;
  /** Tras vaciarse, los archivos regresan. Útil para demos; apágalo en producción. */
  loop?: boolean;
  labels?: {
    hint?: string;
    undo?: string;
    deleted?: (name: string) => string;
    emptied?: string;
    deleteAria?: (name: string) => string;
  };
}

const DEMO: TrashFile[] = [
  { name: "Cotización.pdf", size: "1.2 MB", color: "#e5484d", type: "PDF", tint: "#ffd9d9" },
  { name: "Logo-final.png", size: "840 KB", color: "#12a594", type: "PNG", tint: "#cff3ec" },
  { name: "Respaldo.zip", size: "6.4 MB", color: "#f5a524", type: "ZIP", tint: "#ffe9c2" },
];
const SPOTS: Array<[number, number]> = [[60, 180], [100, 182], [80, 154]];

interface Ball { key: number; slot: number; fi: number; on: boolean }

export function TrashBin({
  files = DEMO,
  onDelete,
  onRestore,
  onEmpty,
  loop = true,
  labels = {},
  accent = "#ff4d2e",
  skin = "dia",
  className,
  style,
}: TrashBinProps) {
  const L = {
    hint: "Arrastra los archivos al bote",
    undo: "Deshacer",
    deleted: (n: string) => `${n} se fue a la basura`,
    emptied: "Papelera vaciada · los archivos volvieron",
    deleteAria: (n: string) => `Eliminar ${n}`,
    ...labels,
  };
  const uid = svgId(useId());
  const root = useRef<HTMLDivElement>(null);
  const can = useRef<HTMLDivElement>(null);
  const fileEls = useRef<Array<HTMLDivElement | null>>([]);
  const busy = useRef(false);
  const goneRef = useRef<number[]>([]);
  const ballKey = useRef(0);
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const drag = useRef<{ i: number; x: number; y: number; dx: number; dy: number } | null>(null);

  const [gone, setGone] = useState<number[]>([]);
  const [balls, setBalls] = useState<Ball[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo: boolean; on: boolean }>({ text: "", undo: false, on: false });

  useEffect(() => () => clearTimeout(toastT.current), []);

  const showToast = (text: string, undo: boolean) => {
    setToast({ text, undo, on: true });
    clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast((t) => ({ ...t, on: false })), 3200);
  };
  const hideToast = () => setToast((t) => ({ ...t, on: false }));

  const hit = (x: number, y: number) => {
    const r = can.current!.getBoundingClientRect();
    return x > r.left - 30 && x < r.right + 30 && y > r.top - 70 && y < r.bottom - 20;
  };

  const wobble = () =>
    can.current?.animate(
      [{ transform: "rotate(0)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-1deg)" }, { transform: "rotate(0)" }],
      { duration: 480, easing: "ease-out" },
    );

  const addBall = (fi: number, n: number) => {
    const key = ++ballKey.current;
    setBalls((b) => [...b, { key, slot: (n - 1) % SPOTS.length, fi, on: false }]);
    requestAnimationFrame(() => requestAnimationFrame(() => setBalls((b) => b.map((x) => (x.key === key ? { ...x, on: true } : x)))));
  };

  const empty = async () => {
    const st = root.current!, c = can.current!, reduce = prefersReducedMotion();
    busy.current = true;
    await c.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-6px) rotate(-3deg)" }, { transform: "translateX(6px) rotate(3deg)" }, { transform: "translateX(-4px)" }, { transform: "translateX(0)" }],
      { duration: 420 },
    ).finished;
    const [x, y] = centerIn(st, c.getBoundingClientRect());
    sfx("pop");
    burst(st, x, y, { n: 26, colors: ["#cfc6b4", "#e8e1d3", "#b8afa0", ...files.map((f) => f.tint)], spread: 130, gravity: 60, round: true, min: 5, max: 12 });
    await c.animate(
      [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.18,.78)", opacity: 1, offset: 0.35 }, { transform: "scale(0)", opacity: 0 }],
      { duration: reduce ? 10 : 420, fill: "forwards" },
    ).finished;
    setBalls([]);
    onEmpty?.(goneRef.current.map((i) => files[i]));
    await sleep(420);
    if (!loop) {
      c.getAnimations().forEach((a) => a.cancel());
      c.style.visibility = "hidden";
      busy.current = false;
      return;
    }
    const back = c.animate(
      [
        { transform: "translateY(-240px)", opacity: 0 },
        { transform: "translateY(0) scale(1.1,.86)", opacity: 1, offset: 0.6 },
        { transform: "translateY(-16px) scale(.97,1.04)", offset: 0.8 },
        { transform: "translateY(0) scale(1)", opacity: 1 },
      ],
      { duration: reduce ? 10 : 780, easing: "ease-out", fill: "forwards" },
    );
    setTimeout(() => {
      sfx("clunk");
      const r2 = c.getBoundingClientRect(), [bx, by] = centerIn(st, r2);
      burst(st, bx, by + r2.height * 0.46, { n: 16, colors: ["#d8cfc0", "#e9e2d6", "#c9bfae"], spread: 90, gravity: -20, up: true, round: true, min: 6, max: 13, dur: 800 });
    }, 470);
    await back.finished;
    c.getAnimations().forEach((a) => a.cancel());
    goneRef.current = [];
    setGone([]);
    requestAnimationFrame(() =>
      fileEls.current.forEach((el, k) =>
        el?.animate([{ transform: "translateX(-30px) scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], {
          duration: 450, delay: k * 110, easing: "cubic-bezier(.3,1.6,.5,1)", fill: "backwards",
        }),
      ),
    );
    showToast(L.emptied, false);
    busy.current = false;
  };

  const swallow = async (i: number, dx: number, dy: number) => {
    const el = fileEls.current[i], c = can.current;
    if (!el || !c) return;
    busy.current = true;
    setOpen(true);
    const r = el.getBoundingClientRect(), cr = c.getBoundingClientRect();
    const tx = dx + cr.left + cr.width * 0.5 - (r.left + r.width / 2);
    const ty = dy + cr.top + cr.height * 0.3 - (r.top + r.height / 2);
    el.style.transition = "none";
    sfx("crumple");
    const a = el.animate(
      [
        { transform: `translate(${dx}px,${dy}px) rotate(0)`, borderRadius: "14px" },
        { transform: `translate(${tx}px,${ty - 46}px) scale(.42) rotate(170deg)`, borderRadius: "45%", offset: 0.55 },
        { transform: `translate(${tx}px,${ty + 34}px) scale(.1) rotate(320deg)`, borderRadius: "50%", opacity: 0 },
      ],
      { duration: prefersReducedMotion() ? 10 : 720, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" },
    );
    await a.finished;
    goneRef.current = [...goneRef.current, i];
    setGone(goneRef.current);
    el.style.transform = "";
    requestAnimationFrame(() => a.cancel());
    addBall(i, goneRef.current.length);
    onDelete?.(files[i], i);
    await sleep(160);
    setOpen(false);
    sfx("thud");
    wobble();
    busy.current = false;
    if (goneRef.current.length === files.length) {
      hideToast();
      await sleep(520);
      void empty();
    } else showToast(L.deleted(files[i].name), true);
  };

  const undo = () => {
    if (!goneRef.current.length || busy.current) return;
    const i = goneRef.current[goneRef.current.length - 1];
    goneRef.current = goneRef.current.slice(0, -1);
    setGone(goneRef.current);
    setBalls((b) => b.map((x, k) => (k === b.length - 1 ? { ...x, on: false } : x)));
    setTimeout(() => setBalls((b) => b.slice(0, goneRef.current.length)), 400);
    requestAnimationFrame(() =>
      fileEls.current[i]?.animate([{ transform: "scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.3,1.6,.5,1)" }),
    );
    hideToast();
    sfx("tick");
    onRestore?.(files[i], i);
  };

  const down = (i: number) => (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest(".ch-trash-del") || busy.current || goneRef.current.includes(i)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { i, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    e.currentTarget.classList.add("is-drag");
    e.currentTarget.style.transition = "none";
  };
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    d.dx = e.clientX - d.x;
    d.dy = e.clientY - d.y;
    e.currentTarget.style.transform = `translate(${d.dx}px,${d.dy}px) rotate(${Math.max(-12, Math.min(12, d.dx * 0.05))}deg) scale(1.04)`;
    setOpen(hit(e.clientX, e.clientY));
  };
  const up = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const el = e.currentTarget;
    el.classList.remove("is-drag");
    drag.current = null;
    if (hit(e.clientX, e.clientY)) void swallow(d.i, d.dx, d.dy);
    else {
      setOpen(false);
      el.style.transition = "transform .6s cubic-bezier(.3,1.6,.5,1)";
      el.style.transform = "";
    }
  };

  const path = "M30 72 L130 72 L121 196 Q120 201 115 201 L45 201 Q40 201 39 196 Z";

  return (
    <div ref={root} className={cn("ch ch-trash", className)} data-skin={skin} style={accentVars(accent, style)}>
      <i className="ch-lamp ch-night" aria-hidden="true" />
      <p className="ch-hint">{L.hint}</p>
      <div className="ch-trash-files">
        {files.map((f, i) => (
          <div
            key={f.name + i}
            ref={(el) => { fileEls.current[i] = el; }}
            className={cn("ch-trash-file", gone.includes(i) && "is-gone")}
            style={{ ["--fc" as string]: f.color }}
            onPointerDown={down(i)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <div className="ch-trash-ic"><span>{f.type}</span></div>
            <div className="ch-trash-fn"><b>{f.name}</b><small>{f.size}</small></div>
            <button
              type="button"
              className="ch-trash-del"
              aria-label={L.deleteAria(f.name)}
              disabled={gone.includes(i)}
              onClick={() => { if (!busy.current && !goneRef.current.includes(i)) void swallow(i, 0, 0); }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 4h10M6 4V2.5h4V4M4.5 4l.7 9.5h5.6l.7-9.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <div ref={can} className={cn("ch-trash-can", open && "is-open")}>
        <svg viewBox="0 0 160 212" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}g`} x1="0" x2="1">
              <stop offset="0" stopColor="#cfd8e2" stopOpacity=".55" />
              <stop offset=".45" stopColor="#ffffff" stopOpacity=".35" />
              <stop offset="1" stopColor="#b8c3cf" stopOpacity=".6" />
            </linearGradient>
            <linearGradient id={`${uid}m`} x1="0" x2="1">
              <stop offset="0" stopColor="#9aa5b1" />
              <stop offset=".35" stopColor="#eef2f6" />
              <stop offset=".6" stopColor="#c3ccd6" />
              <stop offset="1" stopColor="#8d98a5" />
            </linearGradient>
            <clipPath id={`${uid}c`}><path d={path} /></clipPath>
          </defs>
          <ellipse cx="80" cy="205" rx="64" ry="7" fill="#00000026" />
          <g className="ch-trash-body">
            <path d={path} fill="#e9eef3" opacity=".5" />
            <g clipPath={`url(#${uid}c)`}>
              {balls.map((b) => {
                const f = files[b.fi], [x, y] = SPOTS[b.slot];
                return (
                  <g key={b.key} transform={`translate(${x} ${y})`}>
                    <g className={cn("ch-trash-ball", b.on && "is-on")}>
                      <circle r="19" fill={f.tint} stroke={f.color} strokeOpacity=".5" strokeWidth="1.5" />
                      <path d="M-11 -6 L-2 -1 L-8 7 M2 -12 L4 -2 L12 3 M-3 4 L6 9" stroke={f.color} strokeOpacity=".45" strokeWidth="1.4" fill="none" />
                    </g>
                  </g>
                );
              })}
            </g>
            <path d={path} fill={`url(#${uid}g)`} stroke="#8a97a6" strokeWidth="2" />
            <g stroke="#ffffff" strokeOpacity=".55" strokeWidth="2"><path d="M52 78 L56 196" /><path d="M80 78 V196" /><path d="M108 78 L104 196" /></g>
            <path d="M40 80 L46 190" stroke="#fff" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" />
            <rect x="24" y="64" width="112" height="12" rx="6" fill={`url(#${uid}m)`} />
            <ellipse className="ch-trash-ring" cx="80" cy="66" rx="60" ry="9" fill="none" style={{ stroke: "var(--ac)" }} strokeWidth="3" opacity=".7" />
            <ellipse className="ch-trash-hole" cx="80" cy="66" rx="52" ry="5" fill="#2e3640" />
            <rect x="58" y="198" width="44" height="9" rx="4" style={{ fill: "var(--ac-d)" }} />
          </g>
          <g className="ch-trash-lid">
            <rect x="20" y="50" width="120" height="15" rx="7.5" fill={`url(#${uid}m)`} />
            <rect x="22" y="52" width="116" height="4" rx="2" fill="#fff" opacity=".6" />
            <rect x="64" y="41" width="32" height="11" rx="5.5" style={{ fill: "var(--ac)" }} />
          </g>
        </svg>
      </div>
      <div className={cn("ch-trash-toast", toast.on && "is-on")} role="status">
        <span>{toast.text}</span>
        {toast.undo && <button type="button" onClick={undo}>{L.undo}</button>}
      </div>
    </div>
  );
}
