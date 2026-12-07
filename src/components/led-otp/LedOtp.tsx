"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "../../lib/sound";
import { useCountdown } from "../../lib/useCountdown";
import { accentVars, cn, mmss, sleep, type ChispaBaseProps } from "../../lib/utils";
import "./led-otp.css";

/** Dígitos en una matriz de 5×7 puntos. */
const GLYPH: Record<string, string> = {
  0: "01110100011001110101110011000101110", 1: "00100011000010000100001000010001110",
  2: "01110100010000100010001000100011111", 3: "11111000100010000010000011000101110",
  4: "00010001100101010010111110001000010", 5: "11111100001111000001000011000101110",
  6: "00110010001000011110100011000101110", 7: "11111000010001000100010000100001000",
  8: "01110100011000101110100011000101110", 9: "01110100011000101111000010001001100",
};

export interface LedOtpProps extends ChispaBaseProps {
  /** Número de dígitos. Por defecto 6. */
  length?: number;
  /** Valida el código. Devuelve `true` si es correcto. Si no lo pasas, se compara con `demoCode`. */
  onVerify?: (code: string) => boolean | Promise<boolean>;
  /** Código del demo cuando no hay `onVerify`. */
  demoCode?: string;
  /** Se llama al pulsar Reenviar. */
  onResend?: () => void;
  /** Segundos de espera para reenviar. */
  resendSeconds?: number;
  /** A dónde se envió el código, se muestra en el texto. */
  destination?: string;
  labels?: {
    title?: string;
    subtitle?: (dest: string) => string;
    noCode?: string;
    verified?: string;
    resend?: string;
    resendIn?: (t: string) => string;
    demoHint?: (code: string) => string;
    inputAria?: (n: number) => string;
  };
}

export function LedOtp({
  length = 6,
  onVerify,
  demoCode = "481205",
  onResend,
  resendSeconds = 30,
  destination = "+52 55 •••• 0172",
  labels = {},
  accent = "#ffb02e",
  skin = "noche",
  className,
  style,
}: LedOtpProps) {
  const L = {
    title: "Revisa tu teléfono",
    subtitle: (d: string) => `Escribe el código que enviamos al ${d}`,
    noCode: "¿No te llegó?",
    verified: "Verificado.",
    resend: "Reenviar",
    resendIn: (t: string) => `Reenviar en ${t}`,
    demoHint: (c: string) => `Código de prueba: ${c}`,
    inputAria: (n: number) => `Código de ${n} dígitos`,
    ...labels,
  };
  const [value, setValue] = useState("");
  const [focus, setFocus] = useState(false);
  const [status, setStatus] = useState<"" | "ok" | "bad">("");
  const cells = useRef<Array<HTMLDivElement | null>>([]);
  const shown = useRef<string[]>([]);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const { left, restart } = useCountdown(resendSeconds);
  const half = Math.ceil(length / 2);

  // Enciende los puntos de cada dígito, fila por fila
  useEffect(() => {
    cells.current.forEach((c, i) => {
      if (!c) return;
      const d = value[i] ?? "";
      if (shown.current[i] === d) return;
      shown.current[i] = d;
      Array.from(c.children).forEach((dot, k) => {
        dot.classList.remove("is-on");
        if (d && GLYPH[d][k] === "1")
          timers.current.push(setTimeout(() => dot.classList.add("is-on"), Math.floor(k / 5) * 28 + (k % 5) * 8));
      });
    });
  }, [value]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const change = async (raw: string) => {
    if (status === "ok") return;
    const v = raw.replace(/\D/g, "").slice(0, length);
    setValue(v);
    setStatus("");
    sfx("tick");
    if (v.length === length) {
      await sleep(450);
      const ok = onVerify ? await onVerify(v) : v === demoCode;
      if (ok) {
        setStatus("ok");
        sfx("chime", 1.2);
      } else {
        setStatus("bad");
        sfx("buzz");
        await sleep(900);
        setValue("");
        setStatus("");
      }
    }
  };

  const cur = Math.min(value.length, length - 1);

  return (
    <div className={cn("ch ch-led", className)} data-skin={skin} style={accentVars(accent, style)}>
      <div className="ch-led-c">
        <h4>{L.title}</h4>
        <p>{L.subtitle(destination)}</p>
        <label className={cn("ch-led-w", focus && "is-focus", status === "ok" && "is-ok", status === "bad" && "is-bad")}>
          <input
            value={value}
            inputMode="numeric"
            maxLength={length}
            autoComplete="one-time-code"
            aria-label={L.inputAria(length)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onChange={(e) => void change(e.target.value)}
            readOnly={status === "ok"}
          />
          <div className="ch-led-cells">
            {Array.from({ length }, (_, i) => (
              <span key={i} style={{ display: "contents" }}>
                {i === half && <i className="ch-led-sep" />}
                <div
                  ref={(el) => { cells.current[i] = el; }}
                  className={cn("ch-led-cell", i === cur && value.length < length && "is-cur")}
                >
                  {Array.from({ length: 35 }, (_, k) => <i key={k} />)}
                </div>
              </span>
            ))}
          </div>
        </label>
        <p className="ch-led-m">
          {status === "ok" ? L.verified + " " : L.noCode + " "}
          <button
            type="button"
            disabled={left > 0}
            onClick={() => { sfx("tick"); onResend?.(); restart(); }}
          >
            {left > 0 ? L.resendIn(mmss(left)) : L.resend}
          </button>
        </p>
        {!onVerify && <small>{L.demoHint(demoCode)}</small>}
      </div>
    </div>
  );
}
