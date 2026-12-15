"use client";
import { useEffect, useRef, useState } from "react";
import { sfx, tone } from "../../lib/sound";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, prefersReducedMotion, sleep, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./decode-text-steps.css";

export interface DecodeTextStepsProps extends ChispaBaseProps {
  title?: string;
  /** Pasos que se descifran uno tras otro. */
  steps?: string[];
  /** Trabajo real de cada paso; se espera antes de palomearlo. */
  runStep?: (index: number) => Promise<void> | void;
  onDone?: () => void;
  labels?: { waiting?: string; start?: string; again?: string };
}

const STEPS = ["Estableciendo canal cifrado", "Verificando certificados", "Leyendo tus movimientos", "Cuenta conectada"];
const G = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+=<>?";
type Line = { chars: Array<[string, boolean]>; done: boolean };

/** Pasos de conexión estilo terminal: cada línea se descifra letra por letra, se palomea y avanza la barra. */
export function DecodeTextSteps({ title = "Conectando con tu banco", steps = STEPS, runStep, onDone, labels = {}, accent = "#22c55e", skin = "noche", className, style }: DecodeTextStepsProps) {
  const L = { waiting: "Esperando para conectar…", start: "Conectar cuenta", again: "Conectar otra", ...labels };
  const root = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [ran, setRan] = useState(false);
  const alive = useRef(true);
  useTilt(root);
  useEffect(() => () => { alive.current = false; }, []);

  const start = async () => {
    if (busy) return;
    setBusy(true);
    const out: Line[] = [];
    const show = () => setLines(out.map((l) => ({ ...l, chars: [...l.chars] })));
    for (let i = 0; i < steps.length; i++) {
      const text = steps[i], n = text.length, line: Line = { chars: [], done: false };
      out.push(line);
      const job = runStep?.(i);
      for (let f = 0; f <= n + 8; f++) {
        line.chars = [...text].map((ch, k) => (ch === " " || k < f - 8 ? [ch, false] : [G[Math.floor(Math.random() * G.length)], true]));
        show();
        if (f % 3 === 0) tone("square", 1800 + Math.random() * 900, 0, 0.012, 0.01);
        await sleep(prefersReducedMotion() ? 0 : 28);
        if (!alive.current) return;
      }
      await job;
      if (!alive.current) return;
      line.chars = [...text].map((ch) => [ch, false]); line.done = true; show();
      await sleep(prefersReducedMotion() ? 0 : 200);
    }
    sfx("chime", 1.4); setBusy(false); setRan(true); onDone?.();
  };

  const doneCount = lines?.filter((l) => l.done).length ?? 0;
  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-decode-text-steps", className)} style={accentVars(accent, style)}>
      <div className="dcC" data-tilt="4">
        <div className="dcH"><i />{title}</div>
        <ol className="dcL" aria-live="polite">
          {lines
            ? lines.map((l, i) => <li key={i} className={cn(l.done && "done")}><b>{l.done ? "✓" : "›"}</b><span>{l.chars.map(([c, sc], k) => (sc ? <span key={k} className="sc">{c}</span> : c))}</span></li>)
            : <li><b>›</b><span>{L.waiting}</span></li>}
        </ol>
        <div className="dcBar"><i style={{ transform: `scaleX(${doneCount / steps.length})` }} /></div>
        <button type="button" className="dcGo" disabled={busy} onClick={() => void start()}>{ran ? L.again : L.start}</button>
      </div>
    </div>
  );
}
