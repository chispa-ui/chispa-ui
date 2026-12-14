"use client";
import { useEffect, useRef, useState } from "react";
import { acOf } from "../../lib/scope";
import { sfx } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, rnd, type ChispaBaseProps } from "../../lib/utils";
import "./sparkler-border-button.css";

export interface SparklerBorderButtonProps extends ChispaBaseProps {
  title?: string;
  subtitle?: string;
  label?: string;
  onClick?: () => void;
  /** Mensaje después de cada clic. Recibe el número de clics. Vacío para no mostrar nada. */
  message?: (count: number) => string;
}

interface Spark { x: number; y: number; vx: number; vy: number; life: number; t: number; w: number }

/** Botón con bengala: al pasar el cursor suelta chispas que caen con gravedad y, al dar clic, explota en un estallido. */
export function SparklerBorderButton({ title = "Ya casi es el lanzamiento", subtitle = "Pasa el cursor por el botón y da clic", label = "Encender la chispa", onClick, message = (n) => (n === 1 ? "¡Encendida! Faltan 3 días para el lanzamiento" : `¡Otra vez! Llevas ${n} chispas`), accent = "#f97316", skin = "noche", className, style }: SparklerBorderButtonProps) {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [count, setCount] = useState(0);
  const spawnRef = useRef<(x: number, y: number, n: number, pow: number, up?: boolean) => void>(() => {});

  useEffect(() => {
    const st = root.current!, c = cv.current!, cx = c.getContext("2d")!;
    let S: Spark[] = [], raf = 0, W = 0, H = 0, last = 0, alive = true;
    const size = () => { const r = st.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
    const ro = new ResizeObserver(size);
    ro.observe(st);
    size();
    const loop = (n: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.033, (n - (last || n)) / 1000);
      last = n;
      cx.clearRect(0, 0, W, H);
      const night = st.dataset.skin === "noche";
      cx.globalCompositeOperation = night ? "lighter" : "source-over";
      const ac = acOf(st);
      for (const p of S) {
        p.t += dt; p.vy += 520 * dt; p.vx *= 0.985; p.vy *= 0.985;
        const ox = p.x, oy = p.y;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const k = p.t / p.life;
        if (k >= 1) continue;
        const g = cx.createLinearGradient(ox - p.vx * 0.04, oy - p.vy * 0.04, p.x, p.y);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.6, ac); g.addColorStop(1, night ? `rgba(255,248,214,${1 - k})` : `rgba(255,170,40,${1 - k})`);
        cx.strokeStyle = g; cx.lineWidth = p.w * (1 - k * 0.6);
        cx.beginPath(); cx.moveTo(ox - p.vx * 0.04, oy - p.vy * 0.04); cx.lineTo(p.x, p.y); cx.stroke();
        if (Math.random() < 0.02 && k < 0.6) S.push({ x: p.x, y: p.y, vx: rnd(-60, 60), vy: rnd(-60, 20), life: rnd(0.15, 0.35), t: 0, w: 0.8 });
      }
      cx.globalCompositeOperation = "source-over";
      S = S.filter((p) => p.t < p.life);
      if (S.length) raf = requestAnimationFrame(loop); else { last = 0; cx.clearRect(0, 0, W, H); }
    };
    spawnRef.current = (x, y, n, pow, up = false) => {
      for (let i = 0; i < n; i++) { const a = up ? rnd(-Math.PI * 0.95, -Math.PI * 0.05) : rnd(0, Math.PI * 2), v = pow * rnd(0.3, 1); S.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.4, 1.1), t: 0, w: rnd(1, 2.2) }); }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const lastHover = useRef(0);
  const at = (cxp: number, cyp: number) => { const s = root.current!.getBoundingClientRect(); return [cxp - s.left, cyp - s.top] as const; };
  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-sparkler-border-button", className)} style={accentVars(accent, style)}>
      <canvas ref={cv} className="skCv" aria-hidden="true" />
      <div className="skW">
        <h4>{title}</h4>
        {subtitle && <p>{subtitle}</p>}
        <button
          ref={btn}
          type="button"
          className="skB"
          onPointerMove={(e) => { if (prefersReducedMotion()) return; const n = performance.now(); if (n - lastHover.current < 30) return; lastHover.current = n; const [x, y] = at(e.clientX, e.clientY); spawnRef.current(x, y, 5, 240, true); if (Math.random() < 0.25) sfx("tick"); }}
          onClick={() => {
            const b = btn.current!, r = b.getBoundingClientRect(), s = root.current!.getBoundingClientRect(), x = r.left - s.left + r.width / 2, y = r.top - s.top + r.height / 2;
            b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash");
            sfx("pop"); sfx("zip");
            setCount((n) => n + 1);
            onClick?.();
            if (prefersReducedMotion()) return;
            spawnRef.current(x, y, 140, 520);
            for (let i = 0; i < 14; i++) spawnRef.current(r.left - s.left + r.width * (i / 13), y + (r.height / 2) * (i % 2 ? 1 : -1), 4, 200, true);
          }}
        >
          {label}
        </button>
        <span className="skN" aria-live="polite">{count ? message(count) : ""}</span>
      </div>
    </div>
  );
}
