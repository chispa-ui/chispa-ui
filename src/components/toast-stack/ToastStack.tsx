"use client";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { sfx } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { accentVars, cn, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "../../styles/dash.css";
import "../../styles/s7.css";
import "./toast-stack.css";

export type ToastStackKind = "success" | "error" | "info" | "loading";

export interface ToastStackOptions {
  title: ReactNode;
  description?: ReactNode;
  kind?: ToastStackKind;
  /** Nombre para mostrar un avatar en vez del icono. */
  avatar?: string;
  action?: { label: string; onClick: () => void };
  /** Duración en ms; `Infinity` para que no se cierre solo. */
  duration?: number;
}

export interface ToastStackItem extends ToastStackOptions { id: number; dur: number; left: number; created: number }

/** Almacén de avisos. Crea uno propio o usa el global `toast`. */
export function createToaster() {
  let list: ToastStackItem[] = [], seq = 0;
  const subs = new Set<() => void>(), emit = () => { list = list.slice(); subs.forEach((f) => f()); };
  const api = {
    /** Muestra un aviso y devuelve su id. */
    show: (o: ToastStackOptions) => { const dur = o.duration ?? (o.kind === "loading" ? Infinity : 4800); const t: ToastStackItem = { ...o, id: ++seq, dur, left: dur, created: Date.now() }; list = [t, ...list]; emit(); return t.id; },
    update: (id: number, o: Partial<ToastStackOptions>) => { list = list.map((t) => { if (t.id !== id) return t; const dur = o.duration ?? (o.kind && o.kind !== "loading" ? 4800 : t.dur); return { ...t, ...o, dur, left: dur }; }); emit(); },
    dismiss: (id: number) => { list = list.filter((t) => t.id !== id); emit(); },
    success: (title: ReactNode, o: Partial<ToastStackOptions> = {}) => api.show({ ...o, title, kind: "success" }),
    error: (title: ReactNode, o: Partial<ToastStackOptions> = {}) => api.show({ ...o, title, kind: "error" }),
    info: (title: ReactNode, o: Partial<ToastStackOptions> = {}) => api.show({ ...o, title, kind: "info" }),
    /** Aviso que pasa de cargando a éxito o error cuando la promesa termina. */
    promise: <T,>(p: Promise<T>, m: { loading: ReactNode; success: ReactNode | ((v: T) => ReactNode); error: ReactNode | ((e: unknown) => ReactNode); description?: ReactNode }) => {
      const id = api.show({ title: m.loading, description: m.description, kind: "loading" });
      p.then((v) => api.update(id, { kind: "success", title: typeof m.success === "function" ? (m.success as (v: T) => ReactNode)(v) : m.success, description: undefined }), (e) => api.update(id, { kind: "error", title: typeof m.error === "function" ? (m.error as (e: unknown) => ReactNode)(e) : m.error, description: undefined }));
      return p;
    },
    /** Uso interno: avanza los temporizadores. */
    tick: (ms: number, n = 3) => { let gone = false; list.forEach((t, i) => { if (i < n && t.kind !== "loading" && isFinite(t.dur)) { t.left -= ms; if (t.left <= 0) gone = true; } }); if (gone) { list = list.filter((t) => t.left > 0 || t.kind === "loading" || !isFinite(t.dur)); emit(); } },
    get: () => list,
    subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  };
  return api;
}
export type Toaster = ReturnType<typeof createToaster>;

/** Toaster global: `toast.success("Guardado")` desde cualquier parte. */
export const toast = createToaster();

export interface ToastStackProps extends ChispaBaseProps {
  toaster?: Toaster;
  position?: "br" | "bc" | "tc";
  /** Muestra la maqueta de app con botones de prueba. Con `false` la pila queda fija en la ventana. */
  showcase?: boolean;
  /** Máximo de avisos guardados. */
  max?: number;
  labels?: { region?: string; close?: string; title?: string; text?: string; position?: string; br?: string; bc?: string; tc?: string; app?: string };
}

const IC: Record<string, ReactNode> = {
  success: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>,
  error: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"><path d="M12 6v8M12 18v.5" /></svg>,
  info: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"><path d="M12 11v7M12 6v.5" /></svg>,
};
const CLS: Record<ToastStackKind, string> = { success: "ok", error: "er", info: "in2", loading: "ld" };
const avatar = (n: string) => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 70% 62%)`; };

function Toast({ t, i, open, top, onKill }: { t: ToastStackItem; i: number; open: boolean; top: boolean; onKill: (id: number, dx?: number) => void }) {
  const ref = useRef<HTMLLIElement>(null), drag = useRef({ x0: 0, dx: 0, on: false });
  return (
    <li ref={ref} className="toT in" data-id={t.id} tabIndex={0} role="status" aria-hidden={!open && i > 2}
      onAnimationEnd={(e) => e.currentTarget.classList.remove("in")}
      onKeyDown={(e) => { if (e.key === "Escape" || e.key === "Delete") onKill(t.id); }}
      onPointerDown={(e) => { if ((e.target as Element).closest("button")) return; drag.current = { x0: e.clientX, dx: 0, on: true }; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.style.transition = "none"; }}
      onPointerMove={(e) => { if (!drag.current.on) return; const dx = (drag.current.dx = e.clientX - drag.current.x0); e.currentTarget.style.translate = `${dx}px 0`; e.currentTarget.style.opacity = String(1 - Math.min(1, Math.abs(dx) / 220)); }}
      onPointerUp={(e) => { if (!drag.current.on) return; drag.current.on = false; const el = e.currentTarget, dx = drag.current.dx; el.style.transition = ""; if (Math.abs(dx) > 90) { onKill(t.id, dx); sfx("whoosh"); } else { el.style.translate = ""; el.style.opacity = ""; } }}
      style={{ zIndex: 100 - i }} data-top={top || undefined}>
      <button type="button" className="x" aria-label="✕" onClick={() => onKill(t.id)}>✕</button>
      {t.avatar ? <span className="av" style={{ ["--c" as string]: avatar(t.avatar) }}>{t.avatar.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span> : <span className={cn("ic", CLS[t.kind ?? "info"])}>{IC[t.kind ?? "info"]}</span>}
      <span><b>{t.title}</b>{t.description && <small>{t.description}</small>}</span>
      {t.action ? <button type="button" className="ac" onClick={() => { onKill(t.id); t.action!.onClick(); }}>{t.action.label}</button> : <span />}
      {isFinite(t.dur) && t.kind !== "loading" && <span className="pr"><i data-bar={t.id} /></span>}
    </li>
  );
}

/** Sistema de avisos emergentes (toasts): se apilan encogidos y se abren en abanico al pasar el cursor o con el teclado. Éxito, error, deshacer, mensajes con avatar y promesas que pasan de cargando a listo; barra de tiempo que se pausa al leer, arrastrar de lado para descartar y tres posiciones. */
export function ToastStack({ toaster = toast, position: pos0 = "br", showcase = true, max = 6, labels = {}, accent = "#111827", skin = "dia", className, style }: ToastStackProps) {
  const L = { region: "Notificaciones", close: "Cerrar", title: "Avisos emergentes apilados", text: "Se encogen en una pila; pasa el cursor para abrirla. Arrástralos de lado para descartarlos y el tiempo se pausa mientras los lees.", position: "Posición", br: "Abajo derecha", bc: "Abajo centro", tc: "Arriba centro", app: "Mi tienda", ...labels };
  const list = useSyncExternalStore(toaster.subscribe, toaster.get, toaster.get);
  const [pos, setPos] = useState(pos0), [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), ol = useRef<HTMLOListElement>(null), prevIds = useRef<Set<number>>(new Set());
  useEffect(() => setPos(pos0), [pos0]);
  useEffect(() => { if (list.length > max) list.slice(max).forEach((t) => toaster.dismiss(t.id)); }, [list, max, toaster]);
  useEffect(() => { list.forEach((t) => { if (!prevIds.current.has(t.id)) sfx(t.kind === "error" ? "buzz" : "chime", t.kind === "success" ? 1.2 : 1); }); prevIds.current = new Set(list.map((t) => t.id)); }, [list]);

  /* apila o abre en abanico según el cursor */
  useLayoutEffect(() => {
    const o = ol.current; if (!o) return;
    const items = [...o.querySelectorAll<HTMLLIElement>("li.toT:not(.out)")], dir = pos === "tc" ? 1 : -1; let acc = 0;
    items.forEach((li, i) => { const s = li.style; if (open) { s.setProperty("--y", dir * acc + "px"); s.setProperty("--s", "1"); s.setProperty("--o", "1"); acc += li.offsetHeight + 10; } else { s.setProperty("--y", dir * i * 14 + "px"); s.setProperty("--s", String(1 - i * 0.06)); s.setProperty("--o", String(i < 3 ? 1 - i * 0.12 : 0)); } });
    o.style.height = (open ? acc : items[0]?.offsetHeight || 0) + "px";
  });

  useFrameLoop(root, (dt) => {
    if (open || !list.length) return;
    toaster.tick(dt * 1000);
    toaster.get().forEach((t) => { const b = ol.current?.querySelector<HTMLElement>(`[data-bar="${t.id}"]`); if (b && isFinite(t.dur)) b.style.transform = `scaleX(${Math.max(0, t.left / t.dur)})`; });
  }, true);

  const kill = (id: number, dx = 0) => { const el = ol.current?.querySelector<HTMLElement>(`li[data-id="${id}"]`); if (el) { if (dx) { el.style.transition = "transform .25s,opacity .25s"; el.style.translate = `${dx > 0 ? 120 : -120}% 0`; el.style.opacity = "0"; } else el.classList.add("out"); } window.setTimeout(() => toaster.dismiss(id), 280); };

  const demo: Record<string, () => void> = {
    ok: () => toaster.success("Cambios guardados", { description: "Tu catálogo se actualizó en todas las sucursales." }),
    er: () => toaster.error("No se pudo cobrar", { description: "La tarjeta fue rechazada. Prueba con otra o paga en OXXO.", action: { label: "Reintentar", onClick: () => demo.pr() } }),
    undo: () => toaster.info("Producto eliminado", { description: "Sudadera Chispa · Negra M", action: { label: "Deshacer", onClick: () => toaster.success("Producto restaurado") } }),
    pr: () => { toaster.promise(new Promise((r) => setTimeout(r, 1900)), { loading: "Enviando pedido…", description: "Confirmando con la paquetería", success: "Pedido #4821 enviado", error: "No se pudo enviar" }); },
    msg: () => { const n = ["Valeria Torres", "Leonardo Rivera", "Camila Ortiz", "Diego Ramírez"][(Math.random() * 4) | 0]; toaster.show({ avatar: n, title: `${n.split(" ")[0]} te escribió`, description: "¿Tienen la sudadera en talla M y color negro?", action: { label: "Responder", onClick: () => {} } }); },
  };
  const once = useRef(false);
  useEffect(() => {
    if (!showcase) return;
    const el = root.current!, io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !once.current) { once.current = true; window.setTimeout(demo.ok, 700); window.setTimeout(demo.msg, 1500); } }, { threshold: 0.5 });
    io.observe(el); return () => io.disconnect();
  }, [showcase]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-toast-stack dsh s7", !showcase && "bare", className)} style={accentVars(accent, style)}>
      {showcase && <div className="toApp"><header><i />{L.app}</header>
        <div className="toDemo"><h4>{L.title}</h4><p>{L.text}</p>
          <div className="toBt">{[["ok", "#16a34a", "Éxito"], ["er", "#dc2626", "Error"], ["undo", "#111827", "Con deshacer"], ["pr", "#2563eb", "Promesa"], ["msg", "#ec4899", "Mensaje"]].map(([k, c, t]) => <button type="button" key={k} style={{ ["--c" as string]: c }} onClick={demo[k]}><i />{t}</button>)}</div>
          <div className="toPos" role="group" aria-label={L.position}>{(["br", "bc", "tc"] as const).map((p) => <button type="button" key={p} aria-pressed={pos === p} onClick={() => setPos(p)}>{L[p]}</button>)}</div>
        </div></div>}
      <ol ref={ol} className="toR" data-p={pos} aria-live="polite" aria-label={L.region}
        onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
        {list.map((t, i) => <Toast key={t.id} t={t} i={i} open={open} top={pos === "tc"} onKill={kill} />)}
      </ol>
    </div>
  );
}
