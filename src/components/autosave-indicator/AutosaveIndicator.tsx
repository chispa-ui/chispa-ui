"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "../../lib/sound";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, sleep, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./autosave-indicator.css";

export interface AutosaveDoc { title: string; body: string }

export interface AutosaveIndicatorProps extends ChispaBaseProps {
  defaultTitle?: string;
  defaultBody?: string;
  /** Guardado real. Por defecto simula 700 ms. */
  onSave?: (doc: AutosaveDoc) => Promise<void> | void;
  /** Milisegundos sin escribir antes de guardar. */
  debounce?: number;
  /** Sin conexión (controlado). Si no lo pasas, se muestra el interruptor para simularlo. */
  offline?: boolean;
  labels?: {
    saved?: (ago: string) => string; justNow?: string; secsAgo?: (s: number) => string; minsAgo?: (m: number) => string; saving?: string; dirty?: string;
    offlineIdle?: string; offlinePending?: (n: number) => string; sending?: (n: number) => string; words?: (n: number) => string; simulate?: string; titleAria?: string; bodyAria?: string;
  };
}

type State = "ok" | "dirty" | "saving" | "off";
const CK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
const CL = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M8.5 8.5A5 5 0 0 0 7 18h10" /><path d="M12 6a6 6 0 0 1 5.9 5A4 4 0 0 1 20 17" /></svg>;

/** Editor con indicador de guardado automático: cambios sin guardar, guardando, guardado hace X y cola de cambios sin conexión. */
export function AutosaveIndicator({ defaultTitle = "Propuesta para Café La Chispa", defaultBody = "Hola Mariana: te comparto la propuesta del nuevo menú de temporada. Incluye tres bebidas calientes y dos postres.", onSave, debounce = 1200, offline, labels = {}, accent = "#2563eb", skin = "dia", className, style }: AutosaveIndicatorProps) {
  const L = {
    saved: (a: string) => `Guardado ${a}`, justNow: "hace un momento", secsAgo: (s: number) => `hace ${s} s`, minsAgo: (m: number) => `hace ${m} min`, saving: "Guardando…", dirty: "Cambios sin guardar",
    offlineIdle: "Sin conexión · tus cambios se guardan aquí", offlinePending: (n: number) => `Sin conexión · ${n} ${n === 1 ? "cambio pendiente" : "cambios pendientes"}`,
    sending: (n: number) => `Enviando ${n} ${n === 1 ? "cambio" : "cambios"}…`, words: (n: number) => `${n} palabras`, simulate: "Simular sin conexión", titleAria: "Título del documento", bodyAria: "Contenido del documento", ...labels,
  };
  const root = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(defaultTitle);
  const [body, setBody] = useState(defaultBody);
  const [ownOff, setOwnOff] = useState(false);
  const off = offline ?? ownOff;
  const [state, setState] = useState<State>("ok");
  const [savedAt, setSavedAt] = useState(() => Date.now() - 60000);
  const [pend, setPend] = useState(0);
  const [sendingN, setSendingN] = useState(0);
  const [, tick] = useState(0);
  const deb = useRef(0);
  const doc = useRef<AutosaveDoc>({ title, body });
  doc.current = { title, body };
  const offRef = useRef(off);
  offRef.current = off;
  const alive = useRef(true);
  useTilt(root);
  useEffect(() => { const id = window.setInterval(() => tick((x) => x + 1), 5000); return () => { alive.current = false; clearInterval(id); clearTimeout(deb.current); }; }, []);

  const save = async (): Promise<void> => {
    if (offRef.current) { setPend((p) => p + 1); setState("off"); return; }
    setState("saving");
    if (onSave) await onSave(doc.current); else await sleep(700);
    if (!alive.current) return;
    if (offRef.current) return save();
    setSavedAt(Date.now()); setPend(0); setState("ok"); sfx("tick");
  };
  const changed = () => { if (!offRef.current) setState("dirty"); clearTimeout(deb.current); deb.current = window.setTimeout(() => void save(), debounce); };
  const prevOff = useRef(off);
  useEffect(() => {
    if (prevOff.current === off) return;
    prevOff.current = off;
    if (off) { if (state === "ok") setState("off"); return; }
    if (pend) {
      setSendingN(pend); setState("saving");
      void (async () => { if (onSave) await onSave(doc.current); else await sleep(900); if (!alive.current) return; setSavedAt(Date.now()); setPend(0); setSendingN(0); setState("ok"); sfx("chime", 1.5); })();
    } else setState("ok");
  }, [off]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = Math.round((Date.now() - savedAt) / 1000), ago = s < 5 ? L.justNow : s < 60 ? L.secsAgo(s) : L.minsAgo(Math.round(s / 60));
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const chip = state === "ok" ? <>{CK}{L.saved(ago)}</> : state === "saving" ? <><i className="pfSpin" />{sendingN ? L.sending(sendingN) : L.saving}</> : state === "dirty" ? L.dirty : <>{CL}{pend ? L.offlinePending(pend) : L.offlineIdle}</>;

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-autosave-indicator pf", className)} style={accentVars(accent, style)}>
      <div className="pfC" data-tilt="4">
        <div className="agTop">
          <input className="agTi" value={title} aria-label={L.titleAria} onChange={(e) => { setTitle(e.target.value); changed(); }} />
          <span className={cn("agChip", state)} role="status" aria-live="polite">{chip}</span>
        </div>
        <textarea className="agTx" value={body} aria-label={L.bodyAria} onChange={(e) => { setBody(e.target.value); changed(); }} />
        <div className="agFt">
          {offline === undefined ? <label className="pfSw"><input type="checkbox" checked={ownOff} onChange={(e) => { setOwnOff(e.target.checked); sfx("tick"); }} /><i />{L.simulate}</label> : <span />}
          <span>{L.words(words)}</span>
        </div>
      </div>
    </div>
  );
}
