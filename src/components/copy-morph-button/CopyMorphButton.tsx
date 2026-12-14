"use client";
import { useRef, useState } from "react";
import { sfx } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, type ChispaBaseProps } from "../../lib/utils";
import "./copy-morph-button.css";

export interface CopyField {
  label: string;
  value: string;
  /** Muestra el valor tapado y un botón para verlo, para llaves y contraseñas. */
  secret?: boolean;
}

export interface CopyMorphButtonProps extends ChispaBaseProps {
  title?: string;
  fields?: CopyField[];
  note?: string;
  onCopy?: (field: CopyField) => void;
  labels?: { copied?: string; copiedTip?: string; fallback?: string; copy?: (label: string) => string; show?: string; hide?: string };
}

const mask = (v: string) => (v.length > 12 ? v.slice(0, 8) + "•".repeat(10) + v.slice(-4) : "•".repeat(v.length));

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <g className="clip" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="3" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></g>
      <path className="tick" d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Field({ f, onCopied, L }: { f: CopyField; onCopied: (ok: boolean, f: CopyField) => void; L: Required<NonNullable<CopyMorphButtonProps["labels"]>> }) {
  const [shown, setShown] = useState(false);
  const [ok, setOk] = useState(false);
  const sw = useRef<HTMLElement>(null);
  const t = useRef(0);
  const copy = async (b: HTMLButtonElement) => {
    let good = true;
    try { await navigator.clipboard.writeText(f.value); } catch { good = false; }
    setOk(true);
    sfx("chime", 1.5);
    onCopied(good, f);
    sw.current?.animate([{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }], { duration: prefersReducedMotion() ? 10 : 700, easing: "ease-out" });
    b.animate([{ transform: "scale(1)" }, { transform: "scale(.86)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 350 });
    clearTimeout(t.current);
    t.current = window.setTimeout(() => setOk(false), 1600);
  };
  return (
    <div className="cpF">
      <span className="lbl">{f.label}</span>
      <div className="cpBox">
        <span className="swc"><i ref={sw} className="sw" /></span>
        <code>{f.secret && !shown ? mask(f.value) : f.value}</code>
        {f.secret && (
          <button type="button" className="cpEye" aria-label={shown ? L.hide : L.show} aria-pressed={shown} onClick={() => { setShown(!shown); sfx("tick"); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M4 20 20 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ opacity: shown ? 0 : 1 }} /></svg>
          </button>
        )}
        <button type="button" className={cn("cpBtn", ok && "ok")} aria-label={L.copy(f.label)} onClick={(e) => void copy(e.currentTarget)}>
          <CopyIcon /><span className="cpTip">{L.copiedTip}</span>
        </button>
      </div>
    </div>
  );
}

/** Copiar al portapapeles con morph: el ícono se vuelve palomita, un brillo recorre el campo y sale la etiqueta «¡Copiado!». Las llaves se pueden mostrar u ocultar. */
export function CopyMorphButton({
  title = "Conecta tu tienda",
  fields = [{ label: "Instalación", value: "git clone https://github.com/chispa-ui/chispa-ui" }, { label: "Llave de prueba", value: "pk_test_7Hc2Qm9LxR4f2a", secret: true }],
  note = "La llave es de ejemplo, no funciona en ningún servicio.",
  onCopy, labels = {}, accent = "#16a34a", skin = "dia", className, style,
}: CopyMorphButtonProps) {
  const L = { copied: "Copiado al portapapeles.", copiedTip: "¡Copiado!", fallback: "Listo. Si tu navegador no permite copiar aquí, selecciona el texto.", copy: (l: string) => `Copiar ${l.toLowerCase()}`, show: "Mostrar", hide: "Ocultar", ...labels };
  const [msg, setMsg] = useState(note);
  return (
    <div data-skin={skin} className={cn("ch ch-copy-morph-button", className)} style={accentVars(accent, style)}>
      <div className="cpC">
        <h4>{title}</h4>
        {fields.map((f) => <Field key={f.label} f={f} L={L} onCopied={(ok, x) => { setMsg(ok ? L.copied : L.fallback); onCopy?.(x); }} />)}
        <p className="cpNote" aria-live="polite">{msg}</p>
      </div>
    </div>
  );
}
