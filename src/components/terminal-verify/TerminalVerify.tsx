"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, sleep, type ChispaBaseProps } from "../../lib/utils";
import "./terminal-verify.css";

type Tone = "" | "p" | "g" | "r" | "m";
interface Line { id: number; text: string; tone: Tone; ask?: boolean; value?: string; locked?: boolean }

export interface TerminalVerifyProps extends ChispaBaseProps {
  /** Número de dígitos. Por defecto 6. */
  length?: number;
  /** Valida el código. Si no lo pasas, se compara con `demoCode`. */
  onVerify?: (code: string) => boolean | Promise<boolean>;
  demoCode?: string;
  /** Intentos antes de bloquear. */
  maxTries?: number;
  /** Comando que aparece al inicio. */
  command?: string;
  /** A dónde se envió el código. */
  destination?: string;
  /** Mensaje de bienvenida tras verificar. */
  welcome?: string;
  /** Título de la ventana. */
  title?: string;
  onSuccess?: () => void;
  labels?: {
    restart?: string;
    prompt?: (n: number) => string;
    sent?: (dest: string) => string;
    demoHint?: (code: string) => string;
    incomplete?: (n: number) => string;
    verified?: string;
    invalid?: (left: number) => string;
    locked?: string;
  };
}

export function TerminalVerify({
  length = 6,
  onVerify,
  demoCode = "314159",
  maxTries = 3,
  command = "$ chispa auth login",
  destination = "ana@empresa.com",
  welcome = "Bienvenida, Ana. Tu sesión expira en 12 horas.",
  title = "chispa — verificar",
  onSuccess,
  labels = {},
  accent = "#d33682",
  skin = "dia",
  className,
  style,
}: TerminalVerifyProps) {
  const L = {
    restart: "Reiniciar",
    prompt: (n: number) => `Código de ${n} dígitos: `,
    sent: (d: string) => `→ Enviamos un código a ${d}`,
    demoHint: (c: string) => `# código de prueba: ${c}`,
    incomplete: (n: number) => `✖ Escribe los ${n} dígitos`,
    verified: "✔ Dispositivo verificado",
    invalid: (l: number) => `✖ Código inválido (${l} ${l === 1 ? "intento restante" : "intentos restantes"})`,
    locked: "Demasiados intentos. Pulsa Reiniciar arriba.",
    ...labels,
  };
  const [lines, setLines] = useState<Line[]>([]);
  const body = useRef<HTMLDivElement>(null);
  const runId = useRef(0);
  const nextId = useRef(0);
  const tries = useRef(maxTries);
  const started = useRef(false);
  const focused = useRef(new Set<number>());

  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const push = (l: Omit<Line, "id">) => {
    const id = ++nextId.current;
    setLines((x) => [...x, { ...l, id }]);
    return id;
  };
  const patch = (id: number, p: Partial<Line>) => setLines((x) => x.map((l) => (l.id === id ? { ...l, ...p } : l)));

  const type = async (txt: string, tone: Tone, run: number) => {
    const id = push({ text: "", tone });
    const fast = prefersReducedMotion();
    for (let i = 0; i <= txt.length; i++) {
      if (run !== runId.current) return false;
      patch(id, { text: txt.slice(0, i) });
      await sleep(fast ? 0 : 18);
    }
    return true;
  };

  const ask = () => push({ text: L.prompt(length), tone: "", ask: true, value: "" });

  const submit = async (id: number, v: string) => {
    const run = runId.current;
    patch(id, { locked: true });
    if (v.length < length) {
      push({ text: L.incomplete(length), tone: "r" });
      ask();
      return;
    }
    const bar = push({ text: "", tone: "m" });
    for (let k = 0; k <= 10; k++) {
      if (run !== runId.current) return;
      patch(bar, { text: `[${"█".repeat(k)}${"░".repeat(10 - k)}] ${k * 10}%` });
      await sleep(prefersReducedMotion() ? 0 : 90);
    }
    const ok = onVerify ? await onVerify(v) : v === demoCode;
    if (run !== runId.current) return;
    if (ok) {
      push({ text: L.verified, tone: "g" });
      sfx("chime", 1.2);
      onSuccess?.();
      await type(welcome, "", run);
    } else {
      tries.current--;
      push({ text: L.invalid(tries.current), tone: "r" });
      sfx("buzz");
      if (tries.current > 0) ask();
      else push({ text: L.locked, tone: "m" });
    }
  };

  const start = async () => {
    const run = ++runId.current;
    tries.current = maxTries;
    setLines([]);
    if (!(await type(command, "p", run))) return;
    await sleep(200);
    if (run !== runId.current) return;
    if (!(await type(L.sent(destination), "", run))) return;
    if (!onVerify && !(await type(L.demoHint(demoCode), "m", run))) return;
    if (run !== runId.current) return;
    ask();
  };

  // Arranca cuando la terminal entra en pantalla
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting && !started.current) {
        started.current = true;
        void start();
        io.disconnect();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      runId.current++;
      started.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={cn("ch ch-term", className)} data-skin={skin} style={accentVars(accent, style)}>
      <div className="ch-term-win">
        <div className="ch-term-bar">
          <i style={{ background: "#ff5f57" }} />
          <i style={{ background: "#febc2e" }} />
          <i style={{ background: "#28c840" }} />
          <span>{title}</span>
          <button type="button" onClick={() => { sfx("tick"); void start(); }}>{L.restart}</button>
        </div>
        <div className="ch-term-body" ref={body} aria-live="polite">
          {lines.map((l) =>
            l.ask ? (
              <div key={l.id} className="ch-term-in">
                <span><span className="is-p">?</span> {l.text}</span>
                <input
                  value={l.value}
                  inputMode="numeric"
                  maxLength={length}
                  aria-label={L.prompt(length).replace(/:\s*$/, "")}
                  disabled={l.locked}
                  ref={(el) => {
                    if (el && !l.locked && !focused.current.has(l.id)) {
                      focused.current.add(l.id);
                      el.focus({ preventScroll: true });
                    }
                  }}
                  onChange={(e) => {
                    patch(l.id, { value: e.target.value.replace(/\D/g, "").slice(0, length) });
                    sfx("tick");
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    void submit(l.id, l.value ?? "");
                  }}
                />
              </div>
            ) : (
              <div key={l.id} className={l.tone ? `is-${l.tone}` : undefined}>{l.text}</div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
