import { prefersReducedMotion } from "./utils";

export interface ParticlesApi {
  color(c: string): void;
  /** Esfera que gira (estado de reposo). */
  sphere(): void;
  /** Las partículas escriben un texto. `scale` es la altura relativa del texto. */
  text(str: string, scale?: number): void;
  /** Las partículas dibujan una palomita. */
  check(): void;
  /** Las partículas estallan hacia fuera. */
  burst(): void;
  destroy(): void;
}

interface P {
  sx: number; sy: number; sz: number;
  x: number; y: number; tx: number; ty: number;
  j: number;
}

/**
 * Motor de partículas en canvas: una esfera que gira y se transforma en texto o figuras.
 * Se pausa sola cuando sale de la pantalla y se ajusta al tamaño de `host`.
 */
export function createParticles(cv: HTMLCanvasElement, host: HTMLElement): ParticlesApi {
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  const N = window.innerWidth < 600 ? 750 : 1500;
  const reduce = prefersReducedMotion();
  let W = 0, H = 0, dpr = 1, rot = 0, mode: "sphere" | "pts" | "burst" = "sphere";
  let pts: Array<[number, number]> = [], run = false, raf = 0, col = "#fff";
  let last: null | (() => void) = null;

  const P: P[] = Array.from({ length: N }, (_, i) => {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996;
    return { sx: Math.cos(t) * r, sy: y, sz: Math.sin(t) * r, x: 0, y: 0, tx: 0, ty: 0, j: Math.random() };
  });

  const sample = (draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const o = document.createElement("canvas");
    o.width = Math.max(1, Math.floor(W));
    o.height = Math.max(1, Math.floor(H));
    const c = o.getContext("2d", { willReadFrequently: true })!;
    c.fillStyle = "#fff";
    c.strokeStyle = "#fff";
    draw(c, W, H);
    const d = c.getImageData(0, 0, o.width, o.height).data;
    const out: Array<[number, number]> = [];
    const g = W < 500 ? 3 : 4;
    for (let y = 0; y < o.height; y += g)
      for (let x = 0; x < o.width; x += g) if (d[(y * o.width + x) * 4 + 3] > 128) out.push([x, y]);
    for (let i = out.length - 1; i > 0; i--) {
      const k = Math.floor(Math.random() * (i + 1));
      [out[i], out[k]] = [out[k], out[i]];
    }
    return out;
  };

  const frame = () => {
    raf = 0;
    if (!run) return;
    rot += 0.0045;
    const R = Math.min(W, H) * 0.32, cy = H * 0.44, cxm = W / 2;
    const cr = Math.cos(rot), sr = Math.sin(rot), tilt = 0.35, ct = Math.cos(tilt), st2 = Math.sin(tilt);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = col;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      let z = 1;
      if (mode === "sphere") {
        const x1 = p.sx * cr + p.sz * sr, z1 = -p.sx * sr + p.sz * cr, y1 = p.sy * ct - z1 * st2;
        z = p.sy * st2 + z1 * ct;
        p.tx = cxm + x1 * R;
        p.ty = cy + y1 * R;
      } else if (mode === "pts") {
        const q = pts[i % pts.length];
        if (q) {
          p.tx = q[0] + Math.sin(rot * 6 + p.j * 9) * 1.2;
          p.ty = q[1] + Math.cos(rot * 5 + p.j * 7) * 1.2;
        }
      }
      const k = reduce ? 1 : mode === "burst" ? 0.02 : 0.075 + p.j * 0.05;
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      cx.globalAlpha = mode === "sphere" ? 0.25 + (z + 1) * 0.37 : 0.85;
      const s = mode === "sphere" ? 1 + (z + 1) * 0.6 : 1.6;
      cx.fillRect(p.x, p.y, s, s);
    }
    cx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (run) return;
    run = true;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    run = false;
  };
  const still = () => {
    run = true;
    frame();
    cancelAnimationFrame(raf);
    raf = 0;
    run = false;
  };

  const size = () => {
    const r = host.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = W * dpr;
    cv.height = H * dpr;
    P.forEach((p) => {
      if (!p.x) {
        p.x = W / 2 + (Math.random() - 0.5) * W;
        p.y = H / 2 + (Math.random() - 0.5) * H;
      }
    });
    if (mode !== "sphere" && last) last();
    if (reduce) still();
  };

  const api: ParticlesApi = {
    color(c) {
      col = c;
      if (reduce) still();
    },
    sphere() {
      mode = "sphere";
      last = null;
      if (reduce) still();
    },
    text(str, scale = 0.42) {
      last = () => {
        pts = sample((c, w, h) => {
          c.font = `700 ${Math.min(h * scale, w / (str.length * 0.62))}px "Space Grotesk", Inter, sans-serif`;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(str, w / 2, h * 0.42);
        });
        mode = "pts";
      };
      last();
      if (reduce) still();
    },
    check() {
      last = () => {
        pts = sample((c, w, h) => {
          const s = Math.min(w, h) * 0.5;
          c.lineWidth = s * 0.16;
          c.lineCap = "round";
          c.lineJoin = "round";
          c.beginPath();
          c.moveTo(w / 2 - s * 0.42, h * 0.44);
          c.lineTo(w / 2 - s * 0.1, h * 0.44 + s * 0.3);
          c.lineTo(w / 2 + s * 0.45, h * 0.44 - s * 0.32);
          c.stroke();
        });
        mode = "pts";
      };
      last();
      if (reduce) still();
    },
    burst() {
      mode = "burst";
      last = null;
      P.forEach((p) => {
        const a = Math.random() * Math.PI * 2, v = Math.random() * Math.max(W, H) * 0.6;
        p.tx = W / 2 + Math.cos(a) * v;
        p.ty = H * 0.44 + Math.sin(a) * v;
      });
      if (reduce) still();
    },
    destroy() {
      stop();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    },
  };

  const ro = new ResizeObserver(size);
  ro.observe(host);
  size();
  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting && !reduce) start();
    else stop();
  });
  io.observe(host);
  return api;
}
