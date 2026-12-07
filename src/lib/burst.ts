import { rnd } from "./utils";

export interface BurstOptions {
  /** Número de partículas. */
  n?: number;
  colors?: string[];
  /** Distancia que recorren, en px. */
  spread?: number;
  /** Caída al final, en px. Negativo sube. */
  gravity?: number;
  /** Duración base en ms. */
  dur?: number;
  /** Solo hacia arriba. */
  up?: boolean;
  /** Círculos en vez de confeti. */
  round?: boolean;
  min?: number;
  max?: number;
}

/**
 * Lanza confeti o polvo desde (x, y) dentro de `host`.
 * `host` debe tener `position: relative` (o absolute) para que las partículas queden dentro.
 */
export function burst(host: HTMLElement, x: number, y: number, o: BurstOptions = {}) {
  const n = o.n || 18;
  const cols = o.colors || ["#ff4d2e", "#ffc145", "#2bb3a3", "#6c5ce7"];
  const sp = o.spread || 120;
  const gr = o.gravity ?? 140;
  const dur = o.dur || 900;
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i");
    const s = rnd(o.min || 4, o.max || 9);
    const h = o.round ? s : s * rnd(1, 1.8);
    d.style.cssText = `position:absolute;pointer-events:none;z-index:30;left:${x - s / 2}px;top:${y - h / 2}px;width:${s}px;height:${h}px;background:${cols[i % cols.length]};border-radius:${o.round ? "50%" : "2px"}`;
    host.appendChild(d);
    const a = o.up ? rnd(-Math.PI * 0.95, -Math.PI * 0.05) : rnd(0, Math.PI * 2);
    const v = sp * rnd(0.35, 1);
    const dx = Math.cos(a) * v;
    const dy = Math.sin(a) * v;
    const r = rnd(-540, 540);
    d.animate(
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${r * 0.6}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx * 1.25}px,${dy * 1.25 + gr}px) rotate(${r}deg)`, opacity: 0 },
      ],
      { duration: dur * rnd(0.7, 1.2), easing: "cubic-bezier(.2,.7,.4,1)" },
    ).onfinish = () => d.remove();
  }
}
