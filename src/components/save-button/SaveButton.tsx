"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { sfx } from "../../lib/sound";
import { accentVars, cn, sleep, type ChispaBaseProps } from "../../lib/utils";
import "./save-button.css";

export type SaveState = "idle" | "saving" | "saved" | "failed" | "retry";

export interface SaveButtonProps extends ChispaBaseProps {
  /**
   * Guarda de verdad. Si la promesa se rechaza (o la función lanza un error), el botón pasa a "No se guardó".
   * Si no la pasas, simula un guardado exitoso de 1.3 s.
   */
  onSave?: () => unknown | Promise<unknown>;
  /** Textos del botón en cada estado. */
  labels?: Partial<Record<SaveState, string>>;
  /** Mensajes bajo el botón (se anuncian a lectores de pantalla). Pasa `false` para ocultarlos. */
  messages?: Partial<Record<SaveState, string>> | false;
  /** Cuánto se queda visible "Guardado", en ms. */
  savedFor?: number;
  /** Cuánto se queda visible el error antes de ofrecer reintentar, en ms. */
  failedFor?: number;
  /** Se llama en cada cambio de estado. */
  onStateChange?: (state: SaveState) => void;
  disabled?: boolean;
  /** Ancho completo. */
  block?: boolean;
}

const Icon = ({ state }: { state: SaveState }): ReactNode => {
  const p = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (state === "saving") return <i className="ch-save-spin" aria-hidden="true" />;
  if (state === "saved") return <svg {...p} strokeWidth={2.6} className="ch-save-ck"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
  if (state === "failed") return <svg {...p} strokeWidth={2.2}><path d="M12 3 2 20h20Z" /><path d="M12 10v4M12 17h.01" /></svg>;
  if (state === "retry") return <svg {...p} strokeWidth={2.2}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>;
  return <svg {...p} strokeWidth={2}><path d="M5 4h11l3 3v13H5z" /><path d="M8 4v5h7V4M8 20v-6h8v6" /></svg>;
};

/** Botón de guardar con estados de carga, éxito, error y reintento. Se bloquea mientras guarda para evitar envíos dobles. */
export function SaveButton({
  onSave,
  labels = {},
  messages = {},
  savedFor = 2200,
  failedFor = 1600,
  onStateChange,
  disabled,
  block,
  accent = "#2563eb",
  skin = "dia",
  className,
  style,
}: SaveButtonProps) {
  const L: Record<SaveState, string> = { idle: "Guardar cambios", saving: "Guardando…", saved: "Guardado", failed: "No se guardó", retry: "Reintentar", ...labels };
  const M: Record<SaveState, string> = {
    idle: "", saving: "Guardando tus cambios…", saved: "Cambios guardados hace un momento.",
    failed: "No se pudo guardar. Revisa tu conexión y vuelve a intentarlo.", retry: "Tus cambios siguen aquí, no se perdió nada.",
    ...(messages || {}),
  };
  const [state, setState] = useState<SaveState>("idle");
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  const go = (s: SaveState) => { if (!alive.current) return; setState(s); onStateChange?.(s); };

  const click = async () => {
    if (state === "saving") return;
    go("saving");
    sfx("tick");
    try {
      await (onSave ? onSave() : sleep(1300));
      go("saved");
      sfx("chime", 1.4);
      await sleep(savedFor);
      go("idle");
    } catch {
      go("failed");
      sfx("buzz");
      await sleep(failedFor);
      go("retry");
    }
  };

  return (
    <div className={cn("ch ch-save", block && "is-block", className)} data-skin={skin} style={accentVars(accent, style)}>
      <button
        type="button"
        className={cn("ch-save-b", state === "saved" && "is-ok", state === "failed" && "is-err")}
        onClick={click}
        disabled={disabled}
        aria-busy={state === "saving"}
      >
        <span className="ch-save-ic"><Icon state={state} /></span>
        <span>{L[state]}</span>
      </button>
      {messages !== false && (
        <p className={cn("ch-save-m", state === "saved" && "is-ok", state === "failed" && "is-err")} aria-live="polite">{M[state]}</p>
      )}
    </div>
  );
}
