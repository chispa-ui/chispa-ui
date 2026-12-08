"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "../../lib/sound";
import { accentVars, cn, type ChispaBaseProps } from "../../lib/utils";
import "./archive-undo.css";

export interface UndoItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Hora o dato corto a la derecha. */
  meta?: string;
  /** Iniciales del avatar. Si no las pasas, se toman del título. */
  initials?: string;
  /** Color del avatar. */
  color?: string;
}

export interface ArchiveWithUndoProps extends ChispaBaseProps {
  items?: UndoItem[];
  title?: string;
  /** Segundos para deshacer. */
  undoSeconds?: number;
  /** Se llama cuando termina el tiempo para deshacer: aquí archivas de verdad. */
  onCommit?: (ids: string[]) => void;
  /** Se llama si la persona deshace. */
  onUndo?: (ids: string[]) => void;
  /** Escuchar Ctrl+Z / ⌘+Z mientras se puede deshacer. */
  keyboard?: boolean;
  labels?: {
    action?: (n: number) => string;
    done?: (n: number) => string;
    undo?: string;
    empty?: string;
    emptyHint?: string;
    restore?: string;
  };
}

const DEMO: UndoItem[] = [
  { id: "1", title: "Mariana Ruiz", subtitle: "Cotización de mobiliario para oficina", meta: "9:41", color: "#e5484d" },
  { id: "2", title: "Diego Pérez", subtitle: "Re: Factura de noviembre", meta: "8:15", color: "#0ea5e9" },
  { id: "3", title: "Laura Castro", subtitle: "Agenda de la junta del jueves", meta: "Ayer", color: "#f59e0b" },
];

const initialsOf = (s: string) => s.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

/** Lista que archiva al instante y ofrece deshacer durante unos segundos, en lugar de pedir confirmación. */
export function ArchiveWithUndo({
  items = DEMO,
  title = "Bandeja de entrada",
  undoSeconds = 5,
  onCommit,
  onUndo,
  keyboard = true,
  labels = {},
  accent = "#4f46e5",
  skin = "dia",
  className,
  style,
}: ArchiveWithUndoProps) {
  const L = {
    action: (n: number) => (n ? `Archivar ${n}` : "Archivar"),
    done: (n: number) => `${n} ${n === 1 ? "conversación archivada" : "conversaciones archivadas"}`,
    undo: "Deshacer",
    empty: "Bandeja vacía",
    emptyHint: "Todo archivado.",
    restore: "Restaurar demostración",
    ...labels,
  };
  const [list, setList] = useState(items);
  const [checked, setChecked] = useState<Set<string>>(() => new Set(items.map((i) => i.id)));
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<string[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

  useEffect(() => { setList(items); setChecked(new Set(items.map((i) => i.id))); setGone(new Set()); }, [items]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const visible = list.filter((i) => !gone.has(i.id));
  const selected = visible.filter((i) => checked.has(i.id)).map((i) => i.id);

  const archive = () => {
    if (!selected.length || pending) return;
    const ids = selected;
    setGone((g) => new Set([...g, ...ids]));
    setPending(ids);
    sfx("whoosh");
    root.current?.focus({ preventScroll: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPending(null);
      setList((l) => l.filter((i) => !ids.includes(i.id)));
      onCommit?.(ids);
    }, undoSeconds * 1000);
  };

  const undo = () => {
    if (!pending) return;
    clearTimeout(timer.current);
    const ids = pending;
    setGone((g) => { const n = new Set(g); ids.forEach((i) => n.delete(i)); return n; });
    setPending(null);
    sfx("tick");
    onUndo?.(ids);
  };

  useEffect(() => {
    if (!keyboard || !pending) return;
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  });

  const toggle = (id: string) => {
    setChecked((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    sfx("tick");
  };

  const empty = visible.length === 0;

  return (
    <div ref={root} tabIndex={-1} className={cn("ch ch-undo", className)} data-skin={skin} style={accentVars(accent, style)}>
      <div className="ch-undo-card">
        <div className="ch-undo-h">
          <b>{title}</b>
          <button type="button" className="ch-undo-go" onClick={archive} disabled={!selected.length || !!pending}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h18v3H3zM5 10v9h14v-9M10 14h4" /></svg>
            {L.action(selected.length)}
          </button>
        </div>
        <div className="ch-undo-l">
          {list.map((i) => (
            <div key={i.id} className={cn("ch-undo-r", gone.has(i.id) && "is-gone")} aria-hidden={gone.has(i.id)}>
              <input type="checkbox" checked={checked.has(i.id)} onChange={() => toggle(i.id)} aria-label={`Seleccionar ${i.title}`} tabIndex={gone.has(i.id) ? -1 : 0} />
              <span className="ch-undo-av" style={{ background: i.color ?? "var(--ac)" }}>{i.initials ?? initialsOf(i.title)}</span>
              <div><b>{i.title}</b>{i.subtitle && <span>{i.subtitle}</span>}</div>
              {i.meta && <em>{i.meta}</em>}
            </div>
          ))}
          {empty && !pending && (
            <div className="ch-undo-empty">
              <b>{L.empty}</b>{L.emptyHint}
              {items.length > 0 && (
                <button type="button" onClick={() => { setList(items); setChecked(new Set(items.map((i) => i.id))); setGone(new Set()); sfx("tick"); }}>{L.restore}</button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className={cn("ch-undo-t", pending && "is-on")} role="status">
        <span>{pending ? L.done(pending.length) : ""}</span>
        <button type="button" onClick={undo} tabIndex={pending ? 0 : -1}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2.5" />
            <circle key={pending?.join() ?? "x"} className="ch-undo-ring" cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="56.5" strokeLinecap="round" style={{ animationDuration: `${undoSeconds}s` }} />
          </svg>
          {L.undo} {keyboard && <kbd>{mac ? "⌘ Z" : "Ctrl Z"}</kbd>}
        </button>
      </div>
    </div>
  );
}
