"use client";
import { useEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "./utils";

/**
 * Llama a `step(dt, t)` en cada cuadro mientras el elemento está en pantalla.
 * Con movimiento reducido llama una sola vez con `dt = 0`, salvo que `always` sea verdadero (juegos).
 */
export function useFrameLoop(ref: RefObject<HTMLElement | null>, step: (dt: number, t: number) => void, always = false) {
  const cb = useRef(step);
  cb.current = step;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() && !always) { cb.current(0, 0); return; }
    let run = false, raf = 0, last = 0;
    const f = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      cb.current(dt, t / 1000);
      raf = run ? requestAnimationFrame(f) : 0;
    };
    const io = new IntersectionObserver((es) => { run = es[0].isIntersecting; if (run && !raf) { last = 0; raf = requestAnimationFrame(f); } });
    io.observe(el);
    return () => { run = false; cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref, always]);
}
