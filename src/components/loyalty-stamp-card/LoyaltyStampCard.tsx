"use client";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { burst } from "../../lib/burst";
import { sfx, tone } from "../../lib/sound";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, prefersReducedMotion, sleep, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./loyalty-stamp-card.css";

export interface LoyaltyStampCardProps extends ChispaBaseProps {
  business?: string;
  /** Sellos para completar la tarjeta (4 a 12). */
  stamps?: number;
  /** Sellos que ya tiene el cliente. */
  defaultCount?: number;
  folio?: string;
  coupon?: string;
  /** Se llama con cada sello (número de sello). Puede ser asíncrona. */
  onStamp?: (count: number) => void | Promise<void>;
  onComplete?: () => void;
  labels?: { kind?: string; rule?: string; folio?: (f: string) => string; prize?: string; prizeShort?: string; claim?: string; progress?: (n: number, total: number) => string; nextFree?: string; complete?: string; stamp?: string; again?: string };
}

const TACO = (
  <svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="var(--ac)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="20" cy="20" r="17" strokeDasharray="3 2.5" /><path d="M8 25 C8 15 14 11 20 11 C26 11 32 15 32 25Z" fill="var(--ac)" fillOpacity=".12" /><path d="M11 21 q3 -3 5 0 q3 -3 5 0 q3 -3 5 0 q2 -2 3 0" /></g></svg>
);

/** Tarjeta de cliente frecuente: un sello de goma baja a la casilla con su golpe seco; al completar la tarjeta aparece el cupón de premio con confeti. */
export function LoyaltyStampCard({ business = "TAQUERÍA LA ESQUINA", stamps = 10, defaultCount = 0, folio = "0912", coupon = "TACO-11-0912", onStamp, onComplete, labels = {}, accent = "#c1121f", skin = "dia", className, style }: LoyaltyStampCardProps) {
  const total = Math.max(4, Math.min(12, Math.round(stamps)));
  const L = {
    kind: "Tarjeta de cliente frecuente", rule: "Un sello por cada orden", folio: (f: string) => `Folio ${f}`, prize: "¡ORDEN GRATIS!", prizeShort: "ORDEN GRATIS", claim: "Presenta esta tarjeta en caja",
    progress: (n: number, t: number) => `Llevas ${n} de ${t} órdenes`, nextFree: " · ¡la siguiente es gratis!", complete: "¡Completaste la tarjeta!", stamp: "Sellar orden", again: "Nueva tarjeta", ...labels,
  };
  const [n, setN] = useState(Math.min(total, defaultCount)), [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), stamper = useRef<SVGSVGElement>(null), cells = useRef<Array<HTMLElement | null>>([]);
  useTilt(root);
  const rot = useMemo(() => Array.from({ length: 12 }, () => (Math.random() - 0.5) * 36), []);
  const win = n >= total;

  const press = async () => {
    if (busy) return;
    if (win) { setN(0); return; }
    setBusy(true);
    const R = prefersReducedMotion(), st = root.current!, sp = stamper.current!, cell = cells.current[n]!;
    const sr = st.getBoundingClientRect(), r = cell.getBoundingClientRect(), x = r.left - sr.left + r.width / 2 - 27, y = r.top - sr.top + r.height / 2 - 66;
    sp.style.opacity = "1";
    if (!R) await sp.animate([{ transform: `translate(${x + 40}px,${y - 60}px) rotate(12deg)` }, { transform: `translate(${x}px,${y - 14}px) rotate(0)`, offset: 0.6 }, { transform: `translate(${x}px,${y}px) scale(1,.94)` }], { duration: 380, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" }).finished;
    const next = n + 1; setN(next); tone("sine", 140, 70, 0.12, 0.1); tone("triangle", 300, 120, 0.05, 0.05);
    card.current?.animate([{ translate: "0 0" }, { translate: "0 2px" }, { translate: "0 0" }], { duration: 140 });
    const job = Promise.resolve(onStamp?.(next));
    if (!R) await sp.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + 30}px,${y - 70}px) rotate(10deg)`, opacity: 0 }], { duration: 300, easing: "ease-out", fill: "forwards" }).finished;
    sp.style.opacity = "0"; await job;
    if (next >= total) {
      await sleep(200); sfx("chime", 1.3); onComplete?.();
      const b = card.current!.getBoundingClientRect(); if (!R) burst(st, b.left - sr.left + b.width / 2, b.top - sr.top + b.height / 2, { n: 30, colors: [accent, "#ffd23f", "#2a9d8f", "#fff"] });
    }
    setBusy(false);
  };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-loyalty-stamp-card cgS", className)} style={accentVars(accent, { gridTemplateRows: "1fr auto", ...style })}>
      <div ref={card} className={cn("slCd glr", win && "win")} data-tilt="6">
        <div className="slH"><div><b>{business}</b><small>{L.kind}</small></div><em>{n} / {total}</em></div>
        <div className="slG" style={total !== 10 ? { gridTemplateColumns: `repeat(${Math.ceil(total / 2)},minmax(0,1fr))` } : undefined}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} ref={(el) => { cells.current[i] = el; }} className={i < n ? "on" : undefined} style={{ "--r": `${rot[i]}deg` } as CSSProperties}>
              {i < total - 1 ? i + 1 : <>{L.prizeShort.split(" ")[0]}<br />{L.prizeShort.split(" ").slice(1).join(" ")}</>}{TACO}
            </i>
          ))}
        </div>
        <div className="slF"><span>{L.rule}</span><span>{L.folio(folio)}</span></div>
        <div className="slCp" aria-hidden={!win}><b>{L.prize}</b><span>{L.claim}</span><span style={{ font: "600 10px 'JetBrains Mono',monospace" }}>CUPÓN {coupon}</span></div>
      </div>
      <div className="cgInfo"><span aria-live="polite">{win ? L.complete : L.progress(n, total) + (n === total - 1 ? L.nextFree : "")}</span><button type="button" className="cgGo" disabled={busy} onClick={press}>{win ? L.again : L.stamp}</button></div>
      <svg ref={stamper} className="slSt" viewBox="0 0 54 74" aria-hidden="true"><rect x="19" y="0" width="16" height="34" rx="8" fill="#7a4a24" /><rect x="21" y="3" width="4" height="26" rx="2" fill="#fff" opacity=".25" /><rect x="8" y="32" width="38" height="14" rx="3" fill="#3a2b20" /><rect x="5" y="46" width="44" height="12" rx="2" fill="var(--ac)" /></svg>
    </div>
  );
}
