import { useEffect, useRef, useState, type RefObject } from "react";
import { prefersReducedMotion } from "./utils";

/** Número con separador de miles (es-MX). */
export const fmt = (n: number, d = 0) => Number(n).toLocaleString("es-MX", { minimumFractionDigits: d, maximumFractionDigits: d });
/** Dinero con signo: `$1,234` o `-$1,234`. */
export const money = (n: number, d = 0) => (n < 0 ? "-$" : "$") + Number(Math.abs(n)).toLocaleString("es-MX", { minimumFractionDigits: d, maximumFractionDigits: d });
/** Generador pseudoaleatorio estable a partir de una semilla. */
export const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
/** Serie de prueba tipo caminata aleatoria (estable por semilla). */
export const walk = (n: number, base: number, vol: number, seed: number, drift = 0) => { const r = rng(seed); let v = base; return Array.from({ length: n }, () => (v = Math.max(base * 0.2, v * (1 + (r() - 0.5) * vol + drift)))); };
/** Curva suave (Catmull-Rom a Bézier) que pasa por los puntos. */
export const smooth = (P: Array<[number, number]>) => {
  if (P.length < 2) return "";
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2, t = 0.18;
    d += ` C${(p1[0] + (p2[0] - p0[0]) * t).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) * t).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) * t).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) * t).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
/** Trazo de una mini gráfica (sparkline) en una caja de w × h. */
export const spark = (vals: number[], w: number, h: number, pad = 2) => { const mn = Math.min(...vals), mx = Math.max(...vals); return smooth(vals.map((v, i) => [(i / (vals.length - 1 || 1)) * w, h - pad - ((v - mn) / (mx - mn || 1)) * (h - pad * 2)])); };
/** Mezcla dos series punto por punto (k de 0 a 1). */
export const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + ((b[i] ?? v) - v) * k);

/** Tamaño en píxeles de un elemento, actualizado con ResizeObserver. */
export function useSize(ref: RefObject<HTMLElement | null>) {
  const [s, set] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const f = () => set((p) => (p.w === el.clientWidth && p.h === el.clientHeight ? p : { w: el.clientWidth, h: el.clientHeight }));
    f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return s;
}

/** Cuenta de 0 (o del valor anterior) hasta `to` cuando el elemento entra en pantalla. */
export function useCountUp(ref: RefObject<Element | null>, to: number, dur = 1100) {
  const [v, set] = useState(0), from = useRef(0), seen = useRef(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let raf = 0;
    const run = () => {
      const a = from.current; from.current = to;
      if (prefersReducedMotion()) { set(to); return; }
      const t0 = performance.now();
      const s = (n: number) => { const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 4); set(a + (to - a) * e); if (k < 1) raf = requestAnimationFrame(s); };
      raf = requestAnimationFrame(s);
    };
    if (seen.current) { run(); return () => cancelAnimationFrame(raf); }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { seen.current = true; io.disconnect(); run(); } });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [ref, to, dur]);
  return v;
}

/** Anima una serie de números hacia `target` (morph de gráficas). */
export function useSeries(target: number[], dur = 700) {
  const [vals, set] = useState(target), cur = useRef(target);
  const key = target.join(",");
  useEffect(() => {
    const from = cur.current.length === target.length ? cur.current : target;
    if (prefersReducedMotion()) { cur.current = target; set(target); return; }
    const t0 = performance.now(); let raf = 0;
    const s = (n: number) => { const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = mix(from, target, e); cur.current = v; set(v); if (k < 1) raf = requestAnimationFrame(s); };
    raf = requestAnimationFrame(s); return () => cancelAnimationFrame(raf);
  }, [key, dur]); // eslint-disable-line react-hooks/exhaustive-deps
  return vals;
}
