"use client";
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { createParticles, type ParticlesApi } from "../../lib/particles";
import { sfx } from "../../lib/sound";
import { accentVars, cn, sleep, type ChispaBaseProps } from "../../lib/utils";
import "./particle-code.css";

export interface ParticleCodeProps extends ChispaBaseProps {
  /** Número de dígitos. Por defecto 4. */
  length?: number;
  /** Valida el código. Si no lo pasas, se compara con `demoCode`. */
  onVerify?: (code: string) => boolean | Promise<boolean>;
  demoCode?: string;
  onSuccess?: (code: string) => void;
  /** Color de las partículas al verificar. */
  successColor?: string;
  labels?: {
    demoHint?: (code: string) => string;
    ok?: string;
    bad?: string;
    digitAria?: (i: number) => string;
  };
}

/** Lee `--ac-d` ya resuelto por el navegador, para pintar el canvas de día. */
const darkAccent = (el: HTMLElement) => getComputedStyle(el).getPropertyValue("--ac-d").trim();

export function ParticleCode({
  length = 4,
  onVerify,
  demoCode = "7204",
  onSuccess,
  successColor = "#22c55e",
  labels = {},
  accent = "#a78bfa",
  skin = "noche",
  className,
  style,
}: ParticleCodeProps) {
  const L = {
    demoHint: (c: string) => `Código de prueba: ${c}`,
    ok: "Código verificado",
    bad: "No coincide, intenta otra vez",
    digitAria: (i: number) => `Dígito ${i}`,
    ...labels,
  };
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const eng = useRef<ParticlesApi | null>(null);
  const ins = useRef<Array<HTMLInputElement | null>>([]);
  const busy = useRef(false);
  const [vals, setVals] = useState<string[]>(() => Array(length).fill(""));
  const idleMsg = onVerify ? "" : L.demoHint(demoCode);
  const [msg, setMsg] = useState(idleMsg);

  // Guardamos el color vigente en refs para que una verificación en curso use el más reciente
  const look = useRef({ skin, accent });
  look.current = { skin, accent };
  const tint = () => {
    const st = root.current;
    if (!st || !eng.current) return;
    const { skin: s, accent: a } = look.current;
    eng.current.color(s === "dia" ? darkAccent(st) || a : a);
  };

  useEffect(() => {
    if (!cv.current || !root.current) return;
    eng.current = createParticles(cv.current, root.current);
    tint();
    return () => { eng.current?.destroy(); eng.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!busy.current) tint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skin, accent]);

  const update = async (next: string[]) => {
    setVals(next);
    const E = eng.current;
    if (!E) return;
    const v = next.join("");
    if (!v) return E.sphere();
    E.text(next.filter(Boolean).join(" "), 0.34);
    if (next.every(Boolean)) {
      busy.current = true;
      await sleep(900);
      const ok = onVerify ? await onVerify(v) : v === demoCode;
      if (ok) {
        E.color(successColor);
        E.check();
        setMsg(L.ok);
        sfx("chime", 1.3);
        onSuccess?.(v);
        await sleep(2600);
      } else {
        E.burst();
        setMsg(L.bad);
        sfx("pop");
        await sleep(900);
      }
      tint();
      E.sphere();
      setVals(Array(length).fill(""));
      setMsg(idleMsg);
      busy.current = false;
      ins.current[0]?.focus();
    }
  };

  const onInput = (i: number, raw: string) => {
    if (busy.current) return;
    const d = raw.replace(/\D/g, "").slice(-1);
    const next = [...vals];
    next[i] = d;
    if (d) {
      sfx("tick");
      ins.current[i + 1]?.focus();
    }
    void update(next);
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !vals[i] && i > 0) ins.current[i - 1]?.focus();
  };
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const v = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, length);
    if (!v || busy.current) return;
    e.preventDefault();
    const next = Array.from({ length }, (_, k) => v[k] ?? "");
    ins.current[Math.min(v.length, length - 1)]?.focus();
    void update(next);
  };

  return (
    <div ref={root} className={cn("ch ch-pco", className)} data-skin={skin} style={accentVars(accent, style)}>
      <canvas ref={cv} aria-hidden="true" />
      <div className="ch-pco-boxes">
        {vals.map((v, i) => (
          <input
            key={i}
            ref={(el) => { ins.current[i] = el; }}
            value={v}
            inputMode="numeric"
            maxLength={2}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={L.digitAria(i + 1)}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKey(i, e)}
            onPaste={onPaste}
          />
        ))}
      </div>
      <p className="ch-pco-m" role="status">{msg}</p>
    </div>
  );
}
