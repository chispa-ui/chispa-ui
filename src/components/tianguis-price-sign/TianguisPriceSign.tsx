"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { sfx, tone } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, sleep, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./tianguis-price-sign.css";

export interface SignColor { name: string; color: string }

export interface TianguisPriceSignProps extends ChispaBaseProps {
  /** Letrero de arriba. */
  kicker?: string;
  defaultProduct?: string;
  defaultPrice?: number;
  /** Unidad junto al precio. */
  unit?: string;
  /** Colores de cartulina. */
  colors?: SignColor[];
  /** Muestra los campos para editar producto, precio y color. */
  editable?: boolean;
  onWrite?: (product: string, price: number, color: string) => void;
  labels?: { product?: string; price?: string; color?: string; write?: string };
}

const DEFAULT_COLORS: SignColor[] = [{ name: "Naranja", color: "#ff7a1a" }, { name: "Verde", color: "#b6ff3b" }, { name: "Rosa", color: "#ff4fa3" }, { name: "Amarillo", color: "#ffe53b" }];
const money = (p: number) => `$${p % 1 ? p.toFixed(2) : p}`;

/** Cartulina fosforescente de tianguis: el plumón escribe la oferta, el producto y el precio con su rayón, y la cartulina se sacude al terminar. */
export function TianguisPriceSign({
  kicker = "¡OFERTA!", defaultProduct = "Aguacate Hass", defaultPrice = 45, unit = "el kilo", colors = DEFAULT_COLORS, editable = true, onWrite, labels = {},
  accent = "#c1121f", skin = "dia", className, style,
}: TianguisPriceSignProps) {
  const L = { product: "Producto", price: "Precio", color: "Color de cartulina", write: "Rotular cartulina", ...labels };
  const [name, setName] = useState(defaultProduct), [price, setPrice] = useState(String(defaultPrice)), [paper, setPaper] = useState(colors[0]?.color ?? "#ff7a1a");
  const [shown, setShown] = useState({ name: defaultProduct, price: defaultPrice }), [busy, setBusy] = useState(false);
  const card = useRef<HTMLDivElement>(null), of = useRef<HTMLDivElement>(null), pr = useRef<HTMLDivElement>(null), big = useRef<HTMLDivElement>(null), ul = useRef<SVGPathElement>(null), mk = useRef<SVGSVGElement>(null);
  const alive = useRef(true);
  useEffect(() => { [of, pr, big].forEach((r) => r.current?.classList.add("w")); if (ul.current) ul.current.style.strokeDashoffset = "0"; return () => { alive.current = false; }; }, []);

  // El plumón recorre cada renglón mientras el texto se destapa de izquierda a derecha.
  const write = async (el: HTMLElement, ms: number) => {
    const c = card.current!, M = mk.current!, R = prefersReducedMotion(), cr = c.getBoundingClientRect(), r = el.getBoundingClientRect();
    el.style.setProperty("--d", `${ms}ms`); el.classList.remove("w"); void el.offsetWidth; el.classList.add("w");
    M.style.opacity = "1"; const x0 = r.left - cr.left, y = r.top - cr.top + r.height * 0.55, w = r.width;
    if (!R) {
      M.animate([{ transform: `translate(${x0 - 8}px,${y - 14}px) rotate(-20deg)` }, { transform: `translate(${x0 + w * 0.5}px,${y - 18}px) rotate(-14deg)`, offset: 0.5 }, { transform: `translate(${x0 + w - 6}px,${y - 12}px) rotate(-22deg)` }], { duration: ms, easing: "linear", fill: "forwards" });
      for (let t = 0; t < ms; t += 110) tone("triangle", 2600 + Math.random() * 900, 1800, 0.05, 0.012, t / 1000);
    }
    await sleep(R ? 20 : ms);
  };
  const go = async () => {
    if (busy) return; setBusy(true);
    const p = parseFloat(price.replace(/[^\d.]/g, "")) || 0, n = name.trim() || L.product;
    [of, pr, big].forEach((r) => r.current?.classList.remove("w"));
    if (ul.current) { ul.current.style.transition = "none"; ul.current.style.strokeDashoffset = "1"; }
    setShown({ name: n, price: p }); await sleep(60);
    const R = prefersReducedMotion();
    if (of.current && pr.current && big.current) { await write(of.current, 420); await write(pr.current, Math.min(1100, 260 + n.length * 55)); await write(big.current, 700); }
    if (!alive.current) return;
    if (ul.current) { ul.current.style.transition = R ? "none" : "stroke-dashoffset .45s ease-out"; ul.current.style.strokeDashoffset = "0"; }
    await sleep(R ? 10 : 450); if (!alive.current) return;
    if (mk.current) mk.current.style.opacity = "0";
    card.current?.animate([{ transform: "rotate(-2.5deg) scale(1)" }, { transform: "rotate(-1deg) scale(1.03)" }, { transform: "rotate(-2.5deg) scale(1)" }], { duration: R ? 1 : 380 });
    sfx("pop", 1); setBusy(false); onWrite?.(n, p, paper);
  };

  return (
    <div data-skin={skin} className={cn("ch ch-tianguis-price-sign cgS", className)} style={accentVars(accent, { gridTemplateRows: "1fr auto", ...style })}>
      <div ref={card} className="ctCard" style={{ "--paper": paper } as CSSProperties} role="img" aria-label={`${kicker} ${shown.name} ${money(shown.price)} ${unit}`}>
        <i className="ctTape l" /><i className="ctTape r" />
        <div ref={of} className="ctL ctOf" aria-hidden="true">{kicker}</div>
        <div ref={pr} className="ctL ctPr" aria-hidden="true">{shown.name}</div>
        <div ref={big} className="ctL ctBig" aria-hidden="true">{money(shown.price)} <small>{unit}</small></div>
        <svg className="ctUl" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path ref={ul} d="M2 6 C60 2 140 9 198 3" stroke="#1b1b1b" strokeWidth="3" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" /></svg>
        <svg ref={mk} className="ctMk" viewBox="0 0 56 16" aria-hidden="true"><rect x="10" y="3" width="40" height="10" rx="3" fill="#1d4ed8" /><rect x="42" y="3" width="10" height="10" rx="2" fill="#0f172a" /><path d="M10 5 L2 8 L10 11z" fill="#334155" /><rect x="14" y="5" width="20" height="2" rx="1" fill="#fff" opacity=".5" /></svg>
      </div>
      <div className="cgInfo" style={{ gap: 8 }}>
        {editable && (
          <div className="ctRow">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={18} aria-label={L.product} style={{ width: 136 }} />
            <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" maxLength={6} aria-label={L.price} style={{ width: 62 }} />
            <span role="group" aria-label={L.color} style={{ display: "flex", gap: 6 }}>
              {colors.map((c) => <button key={c.color} type="button" className="ctSw" aria-pressed={paper === c.color} aria-label={c.name} style={{ background: c.color }} onClick={() => { setPaper(c.color); tone("sine", 700, 900, 0.06, 0.03); }} />)}
            </span>
          </div>
        )}
        <button type="button" className="cgGo" disabled={busy} onClick={go}>{L.write}</button>
      </div>
    </div>
  );
}
