"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ZDefs } from "../../lib/ZDefs";
import { sfx } from "../../lib/sound";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, prefersReducedMotion, sleep, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./step-progress-ring.css";

export interface RingStep {
  label: string;
  /** Avance (0 a 1) en el que empieza este paso. */
  from: number;
}

export interface StepProgressRingProps extends ChispaBaseProps {
  title?: string;
  file?: string;
  steps?: RingStep[];
  /** Trabajo real: llama `report(p)` (0 a 1). Se aborta con la señal al cancelar. Sin esta prop, simula el avance. */
  run?: (report: (p: number) => void, signal: AbortSignal) => Promise<void>;
  onDone?: () => void;
  onCancel?: () => void;
  labels?: { start?: string; cancel?: string; again?: string; another?: string; idle?: string; waiting?: string; calculating?: string; left?: (s: number) => string; cancelled?: string; cancelledMsg?: string; done?: string; doneMsg?: string; aria?: string };
}

const STEPS: RingStep[] = [{ label: "Leer el archivo", from: 0 }, { label: "Validar 2,480 filas", from: 0.12 }, { label: "Quitar duplicados", from: 0.62 }, { label: "Guardar en tu cuenta", from: 0.82 }];
const LEN = 326.7;
type Phase = "idle" | "run" | "cancel" | "done";

/** Anillo de progreso con pasos: porcentaje y tiempo restante al centro, lista de pasos que se van palomeando y opción de cancelar. */
export function StepProgressRing({ title = "Importando clientes", file = "clientes-2026.csv", steps = STEPS, run, onDone, onCancel, labels = {}, accent = "#2563eb", skin = "dia", className, style }: StepProgressRingProps) {
  const L = {
    start: "Importar", cancel: "Cancelar", again: "Importar de nuevo", another: "Importar otro", idle: "Listo para importar", waiting: "en espera", calculating: "calculando…",
    left: (s: number) => `quedan ~${s} s`, cancelled: "cancelado", cancelledMsg: "Importación cancelada. No se guardó ningún cliente.", done: "Completado",
    doneMsg: "2,431 clientes importados · 49 duplicados omitidos", aria: "Avance de la importación", ...labels,
  };
  const u = svgId(useId());
  const root = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [rest, setRest] = useState<number | null>(null);
  const ctl = useRef<AbortController | null>(null);
  const alive = useRef(true);
  useTilt(root);
  useEffect(() => () => { alive.current = false; ctl.current?.abort(); }, []);

  const stepState = (i: number) => (phase === "done" || p >= (steps[i + 1]?.from ?? 1) ? "ok" : phase === "run" && p >= steps[i].from ? "run" : "");
  const current = steps.find((_, i) => stepState(i) === "run");

  const start = async () => {
    if (phase === "run") { ctl.current?.abort(); return; }
    const c = new AbortController(), t0 = performance.now();
    ctl.current = c;
    setPhase("run"); setP(0); setRest(null);
    const report = (v: number) => {
      if (!alive.current || c.signal.aborted) return;
      const el = (performance.now() - t0) / 1000;
      setP(v); setRest(v > 0.05 ? Math.max(1, Math.round((el / v) * (1 - v))) : null);
    };
    let ok = true;
    try {
      if (run) await run(report, c.signal);
      else {
        let v = 0;
        while (v < 1 && !c.signal.aborted) { await sleep(90); v = Math.min(1, v + (prefersReducedMotion() ? 0.08 : 0.008 + Math.random() * 0.018)); report(v); }
      }
    } catch { ok = false; }
    if (!alive.current) return;
    if (c.signal.aborted || !ok) { setPhase("cancel"); sfx("tick"); onCancel?.(); return; }
    setP(1); setPhase("done"); sfx("chime", 1.3); onDone?.();
  };

  const off = (LEN * (1 - p)).toFixed(1), pct = Math.floor(p * 100);
  const msg = phase === "run" ? (current ? current.label + "…" : "") : phase === "cancel" ? L.cancelledMsg : phase === "done" ? L.doneMsg : L.idle;

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-step-progress-ring pf", className)} style={accentVars(accent, { ["--rg-grad" as string]: `url(#${u}g)`, ...style })}>
      <ZDefs />
      <div className="pfC" data-tilt="4">
        <div className="pfH"><b>{title}</b><small>{phase === "done" ? L.done : file}</small></div>
        <div className="rgW">
          <div className={cn("rgR", phase === "done" && "ok")} role="progressbar" aria-label={L.aria} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <linearGradient id={`${u}g`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" style={{ stopColor: "var(--ac-l)" }} /><stop offset="1" style={{ stopColor: "var(--ac-d)" }} /></linearGradient>
                <radialGradient id={`${u}d`} cx=".4" cy=".35"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
              </defs>
              <circle cx="60" cy="60" r="44" fill={`url(#${u}d)`} opacity=".35" />
              <circle className="tr" cx="60" cy="60" r="52" fill="none" strokeWidth="12" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="#000" strokeOpacity=".07" strokeWidth="12" transform="translate(0 1.5)" />
              <circle className="pr gl" cx="60" cy="60" r="52" fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={LEN} style={{ strokeDashoffset: off }} filter="url(#ch-zBlur3)" opacity=".55" />
              <circle className="pr" cx="60" cy="60" r="52" fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={LEN} style={{ strokeDashoffset: off }} />
              <circle cx="60" cy="60" r="52" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeDasharray={LEN} style={{ strokeDashoffset: off }} transform="translate(0 -3.2)" />
            </svg>
            <div className="rgC">
              {phase === "done"
                ? <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 25l8 8 16-18" /></svg>
                : <div><b>{pct}%</b><small>{phase === "run" ? (rest ? L.left(rest) : L.calculating) : phase === "cancel" ? L.cancelled : L.waiting}</small></div>}
            </div>
          </div>
          <ol className="rgS">{steps.map((s, i) => <li key={s.label} className={stepState(i)}><span className="d" />{s.label}</li>)}</ol>
        </div>
        <div className="rgFt">
          <span className="pfS" aria-live="polite">{msg}</span>
          <button type="button" className={phase === "run" ? "pb2" : "pb"} style={{ height: 38, padding: "0 14px", fontSize: 14 }} onClick={() => void start()}>
            {phase === "run" ? L.cancel : phase === "cancel" ? L.again : phase === "done" ? L.another : L.start}
          </button>
        </div>
      </div>
    </div>
  );
}
