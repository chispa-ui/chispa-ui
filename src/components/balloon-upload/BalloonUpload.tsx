"use client";
import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { burst } from "../../lib/burst";
import { sfx } from "../../lib/sound";
import { Stars } from "../../lib/Stars";
import { accentVars, centerIn, cn, formatBytes, prefersReducedMotion, rnd, svgId, type ChispaBaseProps } from "../../lib/utils";
import "./balloon-upload.css";

export interface BalloonUploadProps extends ChispaBaseProps {
  /**
   * Sube el archivo de verdad. Llama a `onProgress(0..100)` mientras avanza y resuelve al terminar.
   * Si no lo pasas, el progreso es simulado y el archivo no sale del navegador.
   */
  upload?: (file: File, onProgress: (percent: number) => void) => Promise<void>;
  /** Se llama cuando el globo revienta (subida terminada). */
  onComplete?: (file: { name: string; size: number }) => void;
  /** Tamaño máximo en bytes. Por defecto 20 MB. */
  maxSize?: number;
  /** Tipos aceptados por el selector, como en `<input accept>`. */
  accept?: string;
  /** Muestra el botón "Probar con un ejemplo". */
  showDemo?: boolean;
  labels?: {
    hint?: string;
    drop?: string;
    dropSub?: (max: string) => string;
    uploading?: (name: string) => string;
    tooBig?: (max: string) => string;
    done?: string;
    again?: string;
    demo?: string;
    inputAria?: string;
  };
}

export function BalloonUpload({
  upload,
  onComplete,
  maxSize = 20 * 1048576,
  accept,
  showDemo = true,
  labels = {},
  accent = "#ff5a3c",
  skin = "dia",
  className,
  style,
}: BalloonUploadProps) {
  const L = {
    hint: "Suelta un archivo y mira cómo se infla",
    drop: "Suelta tu archivo aquí",
    dropSub: (m: string) => `o toca para elegirlo · hasta ${m}`,
    uploading: (n: string) => `Subiendo ${n}`,
    tooBig: (m: string) => `Ese archivo pesa más de ${m}`,
    done: "subido",
    again: "Subir otro",
    demo: "Probar con un ejemplo",
    inputAria: "Elegir archivo para subir",
    ...labels,
  };
  const maxTxt = formatBytes(maxSize);
  const uid = svgId(useId());
  const root = useRef<HTMLDivElement>(null);
  const balW = useRef<HTMLDivElement>(null);
  const g = useRef<SVGGElement>(null);
  const wr = useRef<SVGGElement>(null);
  const pct = useRef<SVGTextElement>(null);
  const str = useRef<SVGPathElement>(null);
  const bar = useRef<HTMLElement>(null);
  const drop = useRef<HTMLLabelElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const alive = useRef(true);

  const [title, setTitle] = useState(L.drop);
  const [sub, setSub] = useState(L.dropSub(maxTxt));
  const [isBusy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState(0);
  const [done, setDone] = useState<null | { name: string; size: number }>(null);

  const setS = (s: number, rot = 0) => {
    if (!g.current) return;
    g.current.style.transform = `scale(${s}) rotate(${rot}deg)`;
    if (wr.current) wr.current.style.opacity = String(Math.max(0, Math.min(1, 1 - (s - 0.32) / 0.3)));
    pct.current?.setAttribute("opacity", s > 0.5 ? "1" : "0");
  };
  const idle = () => {
    setS(0.32, 10);
    balW.current?.style.setProperty("--sw", "3.2s");
  };

  useEffect(() => {
    alive.current = true;
    idle();
    return () => { alive.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const air = () => {
    const st = root.current, dr = drop.current;
    if (!st || !dr) return;
    const r = dr.getBoundingClientRect(), [x] = centerIn(st, r), y = r.top - st.getBoundingClientRect().top;
    const a = document.createElement("i");
    a.className = "ch-bal-air";
    a.style.left = x + rnd(-14, 14) + "px";
    a.style.top = y + "px";
    st.appendChild(a);
    a.animate([{ transform: "translateY(0) scale(1)", opacity: 0.9 }, { transform: `translateY(-${rnd(50, 90)}px) scale(.3)`, opacity: 0 }], { duration: 700, easing: "ease-out" }).onfinish = () => a.remove();
  };

  const fail = (m: string) => {
    setSub(m);
    setErr((e) => e + 1);
    sfx("buzz");
  };

  const run = async (name: string, size: number, file?: File) => {
    if (busy.current) return;
    if (size > maxSize) return fail(L.tooBig(maxTxt));
    busy.current = true;
    setBusy(true);
    setTitle(L.uploading(name));
    setSub(formatBytes(size));

    // destino: real (si hay `upload`) o simulado
    let target = 0, real = false, failed = false;
    if (upload && file) {
      real = true;
      upload(file, (p) => { target = Math.max(target, Math.min(100, p)); })
        .then(() => { target = 100; })
        .catch(() => { failed = true; });
    }
    let p = 0, last = performance.now(), pause = 0, airT = 0;
    await new Promise<void>((res) => {
      const f = (now: number) => {
        if (!alive.current) return res();
        const dt = (now - last) / 1000;
        last = now;
        if (failed) return res();
        if (real) p += (target - p) * Math.min(1, dt * 6);
        else if (pause > 0) pause -= dt;
        else {
          p += dt * rnd(18, 46);
          if (Math.random() < 0.012) pause = rnd(0.15, 0.45);
        }
        if (real && target >= 100 && p > 99.5) p = 100;
        p = Math.min(100, p);
        airT += dt;
        if (airT > 0.12 && pause <= 0) { airT = 0; air(); }
        setS(0.32 + (0.68 * p) / 100, 10 * (1 - p / 100));
        if (pct.current) pct.current.textContent = Math.floor(p) + "%";
        if (bar.current) bar.current.style.width = p + "%";
        balW.current?.style.setProperty("--sw", (3.2 - (2.6 * p) / 100).toFixed(2) + "s");
        if (p < 100) requestAnimationFrame(f);
        else res();
      };
      requestAnimationFrame(f);
    });
    if (!alive.current) return;
    if (failed) {
      busy.current = false;
      setBusy(false);
      setTitle(L.drop);
      idle();
      return fail("No se pudo subir, intenta otra vez");
    }
    const gg = g.current!, st = root.current!;
    await gg.animate([{ transform: "scale(1)" }, { transform: "scale(1.1,1.16)", offset: 0.6 }, { transform: "scale(1.2,1.08)" }], {
      duration: prefersReducedMotion() ? 10 : 280, easing: "ease-in",
    }).finished;
    const [x, y] = centerIn(st, gg.getBoundingClientRect());
    gg.style.opacity = "0";
    sfx("pop");
    burst(st, x, y, { n: 36, colors: [accent, accent, "#ffc145", "#2bb3a3", "#6c5ce7", "#ffffff"], spread: 170, gravity: 180 });
    str.current?.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(60px)", opacity: 0 }], { duration: 600, easing: "ease-in", fill: "forwards" });
    setDone({ name, size });
    sfx("chime", 1.3);
    onComplete?.({ name, size });
  };

  const reset = () => {
    setDone(null);
    str.current?.getAnimations().forEach((a) => a.cancel());
    if (g.current) g.current.style.opacity = "1";
    idle();
    g.current?.animate([{ transform: "scale(0) rotate(10deg)" }, { transform: "scale(.32) rotate(10deg)" }], { duration: 500, easing: "cubic-bezier(.3,1.7,.5,1)" });
    setBusy(false);
    setTitle(L.drop);
    setSub(L.dropSub(maxTxt));
    if (bar.current) bar.current.style.width = "0";
    if (inp.current) inp.current.value = "";
    busy.current = false;
  };

  const onDrag = (e: DragEvent, on: boolean) => {
    e.preventDefault();
    setOver(on);
    if (!busy.current) on ? setS(0.42, 0) : idle();
  };

  return (
    <div ref={root} className={cn("ch ch-bal", className)} data-skin={skin} style={accentVars(accent, style)}>
      <Stars />
      <i className="ch-bal-moon ch-night" aria-hidden="true" />
      <p className="ch-hint">{L.hint}</p>
      <i className="ch-bal-cloud" style={{ width: 90, height: 26, top: 78, left: "12%" }} aria-hidden="true" />
      <i className="ch-bal-cloud" style={{ width: 64, height: 20, top: 150, right: "14%", animationDuration: "34s" }} aria-hidden="true" />
      {showDemo && (
        <button type="button" className="ch-bal-try" onClick={() => void run("Contrato-arrendamiento.pdf", 2516582)}>
          {L.demo}
        </button>
      )}
      <div ref={balW} className="ch-bal-w">
        <svg viewBox="0 0 120 210" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}r`} cx=".35" cy=".3" r=".8">
              <stop offset="0" style={{ stopColor: "var(--ac-l)" }} />
              <stop offset=".45" style={{ stopColor: "var(--ac)" }} />
              <stop offset="1" style={{ stopColor: "var(--ac-d)" }} />
            </radialGradient>
          </defs>
          <path ref={str} d="M60 158 Q52 175 62 190 T60 212" stroke="#7a8796" strokeWidth="1.6" fill="none" />
          <g ref={g} className="ch-bal-g">
            <path d="M60 8 C96 8 110 40 106 70 C102 104 78 136 60 144 C42 136 18 104 14 70 C10 40 24 8 60 8 Z" fill={`url(#${uid}r)`} />
            <g ref={wr} stroke="#00000040" strokeWidth="2.2" fill="none" strokeLinecap="round">
              <path d="M34 40 Q44 60 36 82" /><path d="M60 22 Q68 50 58 76 Q52 98 62 118" /><path d="M86 38 Q78 64 88 92" /><path d="M44 104 Q56 112 70 106" />
            </g>
            <ellipse cx="40" cy="42" rx="11" ry="20" fill="#fff" opacity=".45" transform="rotate(25 40 42)" />
            <ellipse cx="33" cy="70" rx="3" ry="6" fill="#fff" opacity=".35" transform="rotate(15 33 70)" />
            <path d="M54 143 L66 143 L62 152 L58 152 Z" style={{ fill: "var(--ac-d)" }} />
            <text ref={pct} className="ch-bal-pct" x="60" y="86" textAnchor="middle" opacity="0">0%</text>
          </g>
        </svg>
      </div>
      <label
        ref={drop}
        key={err}
        className={cn("ch-bal-drop", over && "is-over", isBusy && "is-busy", err > 0 && "is-err")}
        style={{ opacity: done ? 0.35 : undefined }}
        onDragEnter={(e) => onDrag(e, true)}
        onDragOver={(e) => onDrag(e, true)}
        onDragLeave={(e) => onDrag(e, false)}
        onDrop={(e) => {
          onDrag(e, false);
          const f = e.dataTransfer?.files?.[0];
          if (f) void run(f.name, f.size, f);
        }}
      >
        <input
          ref={inp}
          type="file"
          accept={accept}
          aria-label={L.inputAria}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void run(f.name, f.size, f);
          }}
        />
        <b>{title}</b>
        <span>{sub}</span>
        <div className="ch-bal-bar"><i ref={bar} /></div>
      </label>
      <div className={cn("ch-bal-ok", done && "is-on")} role="status">
        <svg viewBox="0 0 58 58" aria-hidden="true">
          <circle cx="29" cy="29" r="27" fill="#e5f8ec" />
          <path className="ch-ck" d="M18 30 L26 38 L41 21" stroke="#18a957" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <b>{done?.name}</b>
        <span>{done ? `${formatBytes(done.size)} · ${L.done}` : ""}</span>
        <button type="button" onClick={reset} tabIndex={done ? 0 : -1}>{L.again}</button>
      </div>
    </div>
  );
}
