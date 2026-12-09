"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { burst } from "../../lib/burst";
import { sfx } from "../../lib/sound";
import { accentVars, centerIn, cn, sleep, type ChispaBaseProps } from "../../lib/utils";
import "./live-border-subscribe.css";

export interface LiveBorderSubscribeProps extends ChispaBaseProps {
  /** Guarda el correo. Si lanza un error, se muestra `labels.error`. */
  onSubscribe?: (email: string) => unknown | Promise<unknown>;
  /** Título. Lo que va entre asteriscos se pinta con degradado: `Ideas que *sí* se leen`. */
  title?: string;
  subtitle?: string;
  labels?: {
    placeholder?: string;
    button?: string;
    invalid?: string;
    done?: string;
    error?: string;
    doneAria?: string;
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Suscripción a boletín: un borde de luz recorre la píldora y, al suscribirte, se encoge en una palomita verde con confeti. */
export function LiveBorderSubscribe({
  onSubscribe,
  title = "Ideas que *sí* se leen, cada martes",
  subtitle = "Únete a 12,400 lectores. Cero spam.",
  labels = {},
  accent = "#8b5cf6",
  skin = "noche",
  className,
  style,
}: LiveBorderSubscribeProps) {
  const L = {
    placeholder: "tu@correo.com",
    button: "Suscribirme",
    invalid: "Escribe un correo válido",
    done: "Te suscribiste. Revisa tu correo.",
    error: "No pudimos suscribirte. Intenta de nuevo.",
    doneAria: "Suscrito, toca para volver",
    ...labels,
  };
  const host = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"" | "busy" | "done">("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  useEffect(() => { if (!bad) return; const t = setTimeout(() => setBad(false), 450); return () => clearTimeout(t); }, [bad]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "done") { setState(""); setMsg(""); setEmail(""); return; }
    if (state === "busy") return;
    if (!EMAIL.test(email.trim())) { setBad(true); setMsg(L.invalid); sfx("buzz"); return; }
    setState("busy");
    try {
      await Promise.all([onSubscribe?.(email.trim()), sleep(500)]);
    } catch {
      setState(""); setBad(true); setMsg(L.error); sfx("buzz"); return;
    }
    setState("done");
    setMsg(L.done);
    sfx("chime", 1.3);
    setTimeout(() => {
      if (!host.current || !form.current) return;
      const [x, y] = centerIn(host.current, form.current.getBoundingClientRect());
      const ac = getComputedStyle(host.current).getPropertyValue("--ac").trim() || accent;
      burst(host.current, x, y, { n: 20, colors: [ac, "#f0abfc", "#93c5fd", "#ffffff"], spread: 120, gravity: 60, round: true, min: 3, max: 6 });
    }, 400);
  };

  const parts = title.split("*");
  return (
    <div ref={host} data-skin={skin} className={cn("ch ch-live", className)} style={accentVars(accent, style)}>
      <h4>{parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p))}</h4>
      {subtitle && <p>{subtitle}</p>}
      <div className="ch-live-f">
        <i className="ch-live-g" aria-hidden="true" />
        <form ref={form} className={cn("ch-live-pill", state === "done" && "is-done", bad && "is-bad")} noValidate onSubmit={submit}>
          <div className="ch-live-in">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L.placeholder} aria-label="Correo electrónico" autoComplete="email" />
            <button type="submit" aria-label={state === "done" ? L.doneAria : undefined}>{state === "busy" ? "…" : state === "done" ? "✓" : L.button}</button>
          </div>
        </form>
      </div>
      <span className="ch-live-m" role="status">{msg}</span>
    </div>
  );
}
