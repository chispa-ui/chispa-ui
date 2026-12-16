import { prefersReducedMotion } from "./utils";

/** Interpola de `a` a `b` en `ms` llamando `f` en cada cuadro. Con movimiento reducido salta al final. */
export function tween(a: number, b: number, ms: number, f: (v: number) => void, ease: (k: number) => number = (k) => 1 - Math.pow(1 - k, 3)) {
  return new Promise<void>((res) => {
    if (prefersReducedMotion()) { f(b); return res(); }
    const t0 = performance.now();
    const s = (n: number) => { const k = Math.min(1, (n - t0) / ms); f(a + (b - a) * ease(k)); if (k < 1) requestAnimationFrame(s); else res(); };
    requestAnimationFrame(s);
  });
}
