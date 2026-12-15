"use client";
import { useEffect, useRef, useState } from "react";
import { letras, mxn } from "../../lib/money";
import { sfx, tone } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, sleep, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./vat-quote.css";

export interface QuoteLine {
  name: string;
  qty: number;
  price: number;
}

export interface QuoteTotals {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export interface VatQuoteProps extends ChispaBaseProps {
  /** Conceptos iniciales. */
  lines?: QuoteLine[];
  folio?: string;
  validity?: string;
  /** Tasa de IVA (0.16 = 16 %). */
  taxRate?: number;
  /** Descuento opcional (0.1 = 10 %). Usa 0 para ocultarlo. */
  discountRate?: number;
  maxQty?: number;
  recipient?: string;
  /** Envía la cotización. Puede ser asíncrona. */
  send?: (totals: QuoteTotals) => void | Promise<void>;
  onChange?: (totals: QuoteTotals) => void;
  /** Muestra el total en letras. */
  inWords?: boolean;
  format?: (n: number) => string;
  labels?: { title?: string; discount?: (pct: number) => string; subtotal?: string; discountRow?: (pct: number) => string; tax?: (pct: number) => string; total?: string; to?: (r: string) => string; folding?: string; sent?: (r: string) => string; send?: string; again?: string; less?: string; more?: string };
}

const LINES: QuoteLine[] = [{ name: "Diseño de logotipo", qty: 1, price: 4500 }, { name: "Página web (5 secciones)", qty: 1, price: 12000 }, { name: "Sesión de fotos de producto", qty: 2, price: 1800 }];

/** Cotización editable con IVA: cambias cantidades o activas el descuento y todo se recalcula al momento, con el total en letras. Al enviarla, la hoja se dobla en un avión de papel que sale volando. */
export function VatQuote({ lines = LINES, folio = "COT-0219", validity = "vence en 15 días", taxRate = 0.16, discountRate = 0.1, maxQty = 20, recipient = "compras@cliente.mx", send, onChange, inWords = true, format = mxn, labels = {}, accent = "#0369a1", skin = "dia", className, style }: VatQuoteProps) {
  const pct = (r: number) => Math.round(r * 100);
  const L = {
    title: "Cotización", discount: (p: number) => `Descuento de cliente frecuente (${p}%)`, subtotal: "Subtotal", discountRow: (p: number) => `Descuento ${p}%`, tax: (p: number) => `IVA ${p}%`, total: "Total",
    to: (r: string) => `Para: ${r}`, folding: "Doblando la cotización…", sent: (r: string) => `Enviada a ${r} · te avisamos cuando la abran`, send: "Enviar cotización", again: "Enviar de nuevo", less: "Menos", more: "Más", ...labels,
  };
  const [items, setItems] = useState(lines), [disc, setDisc] = useState(false), [phase, setPhase] = useState<"idle" | "fold" | "fly" | "back">("idle"), [msg, setMsg] = useState(L.to(recipient)), [sent, setSent] = useState(false);
  useEffect(() => setItems(lines), [lines]);
  const base = items.reduce((a, l) => a + l.qty * l.price, 0), discount = disc ? base * discountRate : 0, sub = base - discount, tax = sub * taxRate, total = sub + tax;
  const totals: QuoteTotals = { lines: items, subtotal: base, discount, tax, total };
  const cbChange = useRef(onChange); cbChange.current = onChange;
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } cbChange.current?.(totals); }, [items, disc]); // eslint-disable-line react-hooks/exhaustive-deps

  const bump = (i: number, d: number) => { setItems((it) => it.map((l, k) => (k === i ? { ...l, qty: Math.max(0, Math.min(maxQty, l.qty + d)) } : l))); tone("sine", d > 0 ? 900 : 600, 0, 0.04, 0.03); };
  const go = async () => {
    if (phase !== "idle") return;
    setMsg(L.folding);
    const job = Promise.resolve(send?.(totals));
    if (!prefersReducedMotion()) { setPhase("fold"); await sleep(430); setPhase("fly"); sfx("whoosh", 1); await sleep(1300); }
    await job; setPhase("back"); setMsg(L.sent(recipient)); setSent(true); sfx("chime", 1.1); await sleep(520); setPhase("idle");
  };
  const flying = phase === "fly";

  return (
    <div data-skin={skin} className={cn("ch ch-vat-quote cgS", className)} style={accentVars(accent, { gridTemplateRows: "1fr auto", ...style })}>
      <div className={cn("coQ", phase === "fold" && "fold", phase === "back" && "back")} style={flying ? { background: "transparent", boxShadow: "none", animation: "none" } : undefined}>
        <div style={{ display: "contents", visibility: flying ? "hidden" : undefined }}>
          <div className="coH"><b>{L.title}</b><span>{folio} · {validity}</span></div>
          <div style={{ display: "grid", gap: 6 }}>
            {items.map((l, i) => (
              <div className="coR" key={i}>
                <span>{l.name}</span>
                <span className="coSt"><button type="button" aria-label={`${L.less}: ${l.name}`} onClick={() => bump(i, -1)}>−</button><b>{l.qty}</b><button type="button" aria-label={`${L.more}: ${l.name}`} onClick={() => bump(i, 1)}>+</button></span>
                <em>{format(l.qty * l.price)}</em>
              </div>
            ))}
          </div>
          {discountRate > 0 && <label className="coDs"><input type="checkbox" checked={disc} onChange={(e) => { setDisc(e.target.checked); tone("triangle", 700, 1000, 0.06, 0.03); }} /> {L.discount(pct(discountRate))}</label>}
          <div className="coSm">
            <span>{L.subtotal}</span><span>{format(base)}</span>
            {discount > 0 && <><span>{L.discountRow(pct(discountRate))}</span><span>−{format(discount)}</span></>}
            <span>{L.tax(pct(taxRate))}</span><span>{format(tax)}</span>
            <span className="t">{L.total}</span><span>{format(total)}</span>
          </div>
          {inWords && <div className="coL">{letras(total)}</div>}
        </div>
        <svg className={cn("coPl", flying && "go")} viewBox="0 0 70 46" aria-hidden="true">
          <path d="M2 22 L68 2 L40 44 L30 28Z" fill="#fff" stroke="#9fb1c5" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M68 2 L30 28 L26 40 L40 44" fill="#e6edf5" stroke="#9fb1c5" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="cgInfo"><span aria-live="polite">{msg}</span><button type="button" className="cgGo" disabled={phase !== "idle"} onClick={go}>{sent ? L.again : L.send}</button></div>
    </div>
  );
}
