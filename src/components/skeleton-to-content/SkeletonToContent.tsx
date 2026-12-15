"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { sfx } from "../../lib/sound";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, prefersReducedMotion, sleep, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./skeleton-to-content.css";

export interface SkeletonItem {
  /** Ícono, emoji o imagen. */
  icon: ReactNode;
  /** Color de fondo del ícono. */
  tint?: string;
  title: string;
  subtitle: string;
  value: string;
}

export interface SkeletonToContentProps extends ChispaBaseProps {
  title?: string;
  /** Carga real. Si no la pasas, simula la red y muestra `items`. */
  load?: () => Promise<SkeletonItem[]>;
  items?: SkeletonItem[];
  /** Cuántos renglones de esqueleto mostrar mientras carga. */
  rows?: number;
  /** Muestra el interruptor de «Conexión lenta» para probar. */
  showSlowToggle?: boolean;
  labels?: { reload?: string; slow?: string; stillLoading?: string; loadedIn?: (s: string) => string };
}

const ITEMS: SkeletonItem[] = [
  { icon: "☕", tint: "#fde7c8", title: "Café de olla 500 g", subtitle: "Tostado medio · 1,240 vendidos", value: "$189" },
  { icon: "🍫", tint: "#f3dccb", title: "Chocolate de mesa", subtitle: "Oaxaca · 980 vendidos", value: "$95" },
  { icon: "🫙", tint: "#fff1c4", title: "Miel de abeja", subtitle: "Yucatán · 760 vendidos", value: "$140" },
];

/** Lista con esqueleto con brillo que se convierte en contenido real con una entrada escalonada; avisa si la red va lenta. */
export function SkeletonToContent({ title = "Más vendidos de la semana", load, items = ITEMS, rows = 3, showSlowToggle = true, labels = {}, accent = "#0f766e", skin = "dia", className, style }: SkeletonToContentProps) {
  const L = { reload: "Recargar", slow: "Conexión lenta", stillLoading: "Sigue cargando, la red está lenta…", loadedIn: (s: string) => `Cargó en ${s} s`, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<SkeletonItem[] | null>(load ? null : items);
  const [slow, setSlow] = useState(false);
  const [note, setNote] = useState("");
  const [gen, setGen] = useState(0);
  const alive = useRef(true);
  useTilt(root);
  useEffect(() => () => { alive.current = false; }, []);

  const reload = useCallback(async () => {
    if (!alive.current) return;
    setData(null); setNote("");
    const t0 = performance.now(), hint = window.setTimeout(() => alive.current && setNote(L.stillLoading), 3000);
    const res = load ? await load() : (await sleep(prefersReducedMotion() ? 300 : slow ? 5200 : 1300), items);
    clearTimeout(hint);
    if (!alive.current) return;
    const secs = (performance.now() - t0) / 1000;
    setData(res); setGen((g) => g + 1); setNote(secs > 3 ? L.loadedIn(secs.toFixed(1)) : ""); sfx("tick");
  }, [load, items, slow, L.stillLoading]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (load) void reload(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-skeleton-to-content pf", className)} style={accentVars(accent, style)}>
      <div className="pfC" data-tilt="4">
        <div className="pfH">
          <b>{title}</b>
          <button type="button" className="pb2" disabled={!data} style={{ height: 34, padding: "0 12px", fontSize: 13 }} onClick={() => void reload()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>{L.reload}
          </button>
        </div>
        <div className="skL" aria-live="polite" aria-busy={!data}>
          {data
            ? data.map((it, i) => (
              <div key={`${gen}-${i}`} className="skI real" style={{ animationDelay: `${i * 110}ms` }}>
                <span className="im" style={{ background: it.tint }} aria-hidden="true">{it.icon}</span>
                <div><b>{it.title}</b><span>{it.subtitle}</span></div>
                <em>{it.value}</em>
              </div>
            ))
            : Array.from({ length: rows }, (_, i) => <div key={i} className="skI" aria-hidden="true"><i className="skB skImg" /><div className="skT"><i className="skB" /><i className="skB" /></div><i className="skB skP" /></div>)}
        </div>
        <div className="pfH">
          {showSlowToggle ? <label className="pfSw"><input type="checkbox" checked={slow} onChange={(e) => { setSlow(e.target.checked); sfx("tick"); }} /><i />{L.slow}</label> : <span />}
          <p className="skNote">{note}</p>
        </div>
      </div>
    </div>
  );
}
