import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "./utils";

/** Inclinación 3D con el cursor para todo lo que tenga `data-tilt` dentro de `root` (el número es el ángulo máximo).
 * Usa las variables --rx, --ry, --mx y --my que pinta kit.css. */
export function useTilt(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const host = root.current;
    if (!host || prefersReducedMotion() || matchMedia("(pointer:coarse)").matches) return;
    const els = [...host.querySelectorAll<HTMLElement>("[data-tilt]")];
    const move = (ev: PointerEvent) => els.forEach((e) => {
      const r = e.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height, max = +(e.dataset.tilt || 6);
      e.classList.add("tlt-on");
      e.style.setProperty("--ry", ((x - 0.5) * max * 2).toFixed(2) + "deg"); e.style.setProperty("--rx", ((0.5 - y) * max * 1.4).toFixed(2) + "deg");
      e.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); e.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    const leave = () => els.forEach((e) => { e.classList.remove("tlt-on"); e.style.setProperty("--rx", "0deg"); e.style.setProperty("--ry", "0deg"); });
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave);
    return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, [root]);
}
