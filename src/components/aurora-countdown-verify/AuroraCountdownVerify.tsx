"use client";
import { useEffect, useState } from "react";
import { sfx } from "../../lib/sound";
import { useCodeBoxes } from "../../lib/useCodeBoxes";
import { useCountdown } from "../../lib/useCountdown";
import { accentVars, cn, mmss, sleep, type ChispaBaseProps } from "../../lib/utils";
import "./aurora-countdown-verify.css";

export interface AuroraCountdownVerifyProps extends ChispaBaseProps {
  /** Número de dígitos. */
  length?: number;
  /** Valida el código. Devuelve `true` si es correcto. Sin esta prop se compara con `demoCode`. */
  onVerify?: (code: string) => boolean | Promise<boolean>;
  /** Código del demo cuando no hay `onVerify`. */
  demoCode?: string;
  /** Se llama al pedir otro código. */
  onResend?: () => void;
  /** Segundos de espera antes de poder reenviar. */
  resendSeconds?: number;
  /** A dónde se envió el código. */
  destination?: string;
  /** Muestra el código de prueba debajo de la tarjeta. */
  showDemoHint?: boolean;
  labels?: {
    title?: string;
    subtitle?: (dest: string) => string;
    verify?: string;
    verifying?: string;
    verified?: string;
    wrong?: string;
    resendIn?: (t: string) => string;
    noCode?: string;
    resend?: string;
    demoHint?: (code: string) => string;
  };
}

/** Verificación minimalista sobre una aurora: casillas que entran escalonadas y un anillo que cuenta el tiempo para reenviar. */
export function AuroraCountdownVerify({
  length = 4,
  onVerify,
  demoCode = "9064",
  onResend,
  resendSeconds = 30,
  destination = "a•••@empresa.com",
  showDemoHint = true,
  labels = {},
  accent = "#7c3aed",
  skin = "dia",
  className,
  style,
}: AuroraCountdownVerifyProps) {
  const L = {
    title: "Confirma que eres tú",
    subtitle: (d: string) => `Escribe el código que enviamos a ${d}`,
    verify: "Verificar código",
    verifying: "Verificando…",
    verified: "Listo, verificado",
    wrong: "Código incorrecto",
    resendIn: (t: string) => `Reenviar en ${t}`,
    noCode: "¿No llegó?",
    resend: "Reenviar código",
    demoHint: (c: string) => `Tu código de prueba es ${c}`,
    ...labels,
  };
  const boxes = useCodeBoxes(length);
  const { left, restart } = useCountdown(resendSeconds);
  const [state, setState] = useState<"" | "busy" | "ok" | "bad">("");
  const [shake, setShake] = useState(false);
  useEffect(() => { if (!shake) return; const t = setTimeout(() => setShake(false), 450); return () => clearTimeout(t); }, [shake]);

  const verify = async () => {
    setState("busy");
    const code = boxes.code;
    const ok = onVerify ? await onVerify(code) : (await sleep(700), code === demoCode);
    if (ok) {
      setState("ok");
      sfx("chime", 1.2);
      await sleep(2600);
    } else {
      setState("bad");
      setShake(true);
      sfx("buzz");
      await sleep(900);
    }
    setState("");
    boxes.clear();
  };

  const label = state === "busy" ? L.verifying : state === "ok" ? L.verified : state === "bad" ? L.wrong : L.verify;
  return (
    <div data-skin={skin} className={cn("ch ch-aur", className)} style={accentVars(accent, style)}>
      <i className="ch-aur-b1" aria-hidden="true" />
      <i className="ch-aur-b2" aria-hidden="true" />
      <i className="ch-aur-b3" aria-hidden="true" />
      <div className="ch-aur-w">
        <div className={cn("ch-aur-c", shake && "is-bad")}>
          <span className="ch-aur-ic" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor" /><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
          </span>
          <h4>{L.title}</h4>
          <p>{L.subtitle(destination)}</p>
          <div className="ch-aur-bx">
            {Array.from({ length }, (_, i) => (
              <input key={i} {...boxes.bind(i)} aria-label={`Dígito ${i + 1}`} style={{ animationDelay: `${i * 0.07}s` }} disabled={state !== ""} />
            ))}
          </div>
          <button type="button" className={cn("ch-aur-btn", state === "ok" && "is-ok")} disabled={!boxes.full || state !== ""} onClick={verify} aria-live="polite">
            {label}
          </button>
          <div className="ch-aur-re">
            {left > 0 ? (
              <>
                <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" className="ch-aur-tr" /><circle cx="10" cy="10" r="8" className="ch-aur-rg" style={{ strokeDashoffset: 50.3 * (1 - left / resendSeconds) }} /></svg>
                <span>{L.resendIn(mmss(left))}</span>
              </>
            ) : (
              <>
                {L.noCode}{" "}
                <button type="button" onClick={() => { sfx("tick"); onResend?.(); restart(); }}>{L.resend}</button>
              </>
            )}
          </div>
        </div>
        {showDemoHint && !onVerify && <p className="ch-aur-hint">{L.demoHint(demoCode)}</p>}
      </div>
    </div>
  );
}
