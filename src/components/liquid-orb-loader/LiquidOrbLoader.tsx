"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ZDefs } from "../../lib/ZDefs";
import { SVG_NS, q } from "../../lib/scope";
import { sfx, tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, prefersReducedMotion, rnd, sleep, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./liquid-orb-loader.css";

export interface LiquidOrbLoaderProps extends ChispaBaseProps {
  /** Avance controlado (0 a 1). Si lo pasas, el orbe sigue tu valor y el botón se oculta. */
  value?: number;
  /** Total de elementos para el texto «Subiendo n de total». */
  total?: number;
  /** Trabajo real al pulsar el botón: llama `report(p)` (0 a 1). Sin esta prop, simula el avance. */
  run?: (report: (p: number) => void) => Promise<void>;
  onDone?: () => void;
  labels?: { idle?: (total: string) => string; uploading?: (n: string, total: string) => string; done?: string; start?: string; again?: string; aria?: string };
}

const wave = (lvl: number, ph: number, a: number, f: number) => { let d = `M0 ${lvl}`; for (let x = 0; x <= 200; x += 8) d += ` L${x} ${(lvl + Math.sin(x * f + ph) * a).toFixed(2)}`; return d + " L200 200 L0 200Z"; };

/** Orbe de vidrio que se llena de líquido con olas y burbujas; el porcentaje cambia de color donde lo cubre el líquido. */
export function LiquidOrbLoader({ value, total = 1284, run, onDone, labels = {}, accent = "#06b6d4", skin = "dia", className, style }: LiquidOrbLoaderProps) {
  const fmt = (n: number) => n.toLocaleString("es-MX");
  const L = {
    idle: (t: string) => `Fotos en tu teléfono: ${t}`, uploading: (n: string, t: string) => `Subiendo ${n} de ${t} fotos`, done: "Todas tus fotos están a salvo en la nube",
    start: "Sincronizar", again: "Sincronizar de nuevo", aria: "Sincronización", ...labels,
  };
  const u = svgId(useId());
  const root = useRef<HTMLDivElement>(null);
  const v = useRef({ p: value ?? 0, shown: value ?? 0, amp: 6, lastBub: 0 });
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [n, setN] = useState(0);
  const alive = useRef(true);
  useTilt(root);
  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => { if (value !== undefined) v.current.p = Math.max(0, Math.min(1, value)); }, [value]);

  const paint = (lvl: number, ph: number, amp: number) => {
    const st = root.current!, s = v.current, f = wave(lvl, ph * -2.8, amp, 0.05), pct = Math.round(s.shown * 100);
    q(st, "lqBack").setAttribute("d", wave(lvl - 2, ph * 2.2 + 1.5, amp * 0.8, 0.045));
    q(st, "lqFront").setAttribute("d", f); q(st, "lqWvP").setAttribute("d", f);
    q(st, "lqT1").textContent = q(st, "lqT2").textContent = pct + "%";
    q(st, "lqO").setAttribute("aria-valuenow", String(pct));
  };
  useFrameLoop(root, (dt, t) => {
    const s = v.current, st = root.current;
    if (!st) return;
    if (dt === 0) { s.shown = s.p; paint(186 - 172 * s.p, 0, 0); return; }
    s.shown += (s.p - s.shown) * Math.min(1, dt * 3);
    s.amp += ((s.shown > 0 && s.shown < 1 ? 6 : 2) - s.amp) * Math.min(1, dt * 2);
    paint(186 - 172 * s.shown, t, s.amp);
    if (t - s.lastBub > 0.38 && s.shown >= 0.08) {
      s.lastBub = t;
      const c = document.createElementNS(SVG_NS, "circle"), bub = q(st, "lqBub"), top = 186 - 172 * s.shown;
      c.setAttribute("cx", String(rnd(40, 160))); c.setAttribute("cy", "196"); c.setAttribute("r", String(rnd(1.5, 4))); c.setAttribute("fill", "#fff"); c.setAttribute("opacity", ".6");
      bub.appendChild(c);
      c.animate([{ transform: "translate(0,0)", opacity: 0.7 }, { transform: `translate(${rnd(-8, 8)}px,${top - 196 + 8}px)`, opacity: 0 }], { duration: rnd(1400, 2400), easing: "ease-in" }).onfinish = () => c.remove();
    }
  });
  useEffect(() => { if (prefersReducedMotion()) { const id = window.setInterval(() => { const s = v.current; s.shown = s.p; if (root.current) paint(186 - 172 * s.p, 0, 0); }, 200); return () => clearInterval(id); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    if (phase === "run") return;
    const s = v.current, report = (p: number) => { s.p = Math.max(0, Math.min(1, p)); setN(Math.floor(s.p * total)); };
    setPhase("run"); report(0);
    if (run) await run(report);
    else {
      let p = 0;
      while (p < 1) { await sleep(120); if (!alive.current) return; p = Math.min(1, p + (prefersReducedMotion() ? 0.1 : 0.01 + Math.random() * 0.025)); report(p); if (Math.random() < 0.2) tone("sine", 500 + p * 600, 0, 0.05, 0.02); }
    }
    report(1);
    await sleep(600);
    if (!alive.current) return;
    setPhase("done"); sfx("chime", 1.3); onDone?.();
  };

  const msg = phase === "run" ? L.uploading(fmt(n), fmt(total)) : phase === "done" ? L.done : L.idle(fmt(total));
  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-liquid-orb-loader grain", className)} style={accentVars(accent, style)}>
      <ZDefs />
      <div className={cn("lqO", phase === "done" && "done")} data-k="lqO" data-tilt="8" role="progressbar" aria-label={L.aria} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><svg viewBox="0 0 200 200" aria-hidden="true">
      <defs><clipPath id={`${u}lqClip`}><circle cx="100" cy="100" r="86" /></clipPath>
        <linearGradient id={`${u}lqL`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" style={{ stopColor: "var(--ac-l)" }} /><stop offset="1" style={{ stopColor: "var(--ac-d)" }} /></linearGradient>
        <radialGradient id={`${u}lqHi`} cx=".3" cy=".22" r=".4"><stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset=".5" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <clipPath id={`${u}lqWv`}><path className="lqWvP" data-k="lqWvP" /></clipPath><radialGradient id={`${u}lqEdge`}><stop offset=".78" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#001a24" stopOpacity=".35" /></radialGradient></defs>
      <ellipse cx="100" cy="206" rx="64" ry="9" fill="#000" opacity=".25" filter="url(#ch-zBlur3)" /><ellipse cx="100" cy="204" rx="40" ry="5" style={{ fill: "var(--ac)" }} opacity=".35" filter="url(#ch-zBlur3)" /><circle cx="100" cy="100" r="92" fill="none" style={{ stroke: "var(--glass)" }} strokeOpacity=".6" strokeWidth="3" /><circle cx="100" cy="100" r="95" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
      <circle cx="100" cy="100" r="86" fill="#fff" opacity=".12" />
      <text className="lqTxt lqT1" data-k="lqT1" x="100" y="114" textAnchor="middle" style={{ fill: "var(--ac-d)" }}>0%</text>
      <g clipPath={`url(#${u}lqClip)`}><path className="lqBack" data-k="lqBack" style={{ fill: "var(--ac)" }} opacity=".45" /><path className="lqFront" data-k="lqFront" fill={`url(#${u}lqL)`} /><g className="lqBub" data-k="lqBub"></g></g>
      <g clipPath={`url(#${u}lqWv)`}><text className="lqTxt lqT2" data-k="lqT2" x="100" y="114" textAnchor="middle" fill="#fff">0%</text></g>
      <circle cx="100" cy="100" r="86" fill={`url(#${u}lqHi)`} /><circle cx="100" cy="100" r="86" fill={`url(#${u}lqEdge)`} /><path d="M48 60 A60 60 0 0 1 92 30" stroke="#fff" strokeOpacity=".75" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M150 150 A60 60 0 0 1 130 168" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg></div>
    <div className="lqInfo"><span aria-live="polite">{msg}</span>{value === undefined && <button type="button" className="lqGo" disabled={phase === "run"} onClick={() => void start()}>{phase === "done" ? L.again : L.start}</button>}</div>
    </div>
  );
}
