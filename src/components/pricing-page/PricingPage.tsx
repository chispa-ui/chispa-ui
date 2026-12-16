"use client";
import { useRef, useState } from "react";
import { burst } from "../../lib/burst";
import { money } from "../../lib/dash";
import { tone } from "../../lib/sound";
import { tween } from "../../lib/tween";
import { accentVars, cn, prefersReducedMotion, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "../../styles/dash.css";
import "./pricing-page.css";

export interface PricingPlan {
  name: string;
  description: string;
  /** Precio mensual; 0 se muestra como «Gratis». */
  price: number;
  features: string[];
  /** Lo que no incluye (se muestra tachado). */
  missing?: string[];
  cta: string;
  featured?: boolean;
}

export interface PricingPageProps extends ChispaBaseProps {
  title?: string;
  plans?: PricingPlan[];
  /** Descuento del pago anual (0.2 = 20 %). */
  yearlyDiscount?: number;
  currency?: string;
  onChoose?: (plan: PricingPlan, yearly: boolean, price: number) => void | Promise<void>;
  format?: (n: number) => string;
  labels?: { period?: string; monthly?: string; yearly?: string; free?: string; perMonth?: string; save?: (s: string) => string; popular?: string; done?: string };
}

const PLANS: PricingPlan[] = [
  { name: "Inicial", description: "Para probar sin compromiso", price: 0, features: ["1 proyecto", "Componentes básicos", "Soporte por comunidad"], missing: ["Componentes Pro", "Equipos"], cta: "Empezar gratis" },
  { name: "Pro", description: "Para freelancers y estudios", price: 349, features: ["Proyectos ilimitados", "Todos los componentes Pro", "Actualizaciones de por vida", "Soporte prioritario"], missing: ["Equipos"], cta: "Probar 14 días", featured: true },
  { name: "Equipo", description: "Para empresas con varios diseñadores", price: 1290, features: ["Todo lo de Pro", "Hasta 10 personas", "Biblioteca compartida", "Factura mensual"], cta: "Hablar con ventas" },
];

/** Tres planes con interruptor mensual o anual: la pastilla se desliza, los precios ruedan al nuevo monto y aparece cuánto ahorras al año. El plan recomendado lleva un borde de degradado que gira. En celular los planes se vuelven un carrusel con anclaje. */
export function PricingPage({ title = "Un precio justo para cada etapa", plans = PLANS, yearlyDiscount = 0.2, currency = "MXN", onChoose, format = (n) => money(Math.round(n)), labels = {}, accent = "#6366f1", skin = "dia", className, style }: PricingPageProps) {
  const L = { period: "Periodo de cobro", monthly: "Mensual", yearly: "Anual", free: "Gratis", perMonth: `${currency} / mes`, save: (s: string) => `Ahorras ${s} al año`, popular: "Más popular", done: "✓ ¡Listo!", ...labels };
  const [yr, setYr] = useState(false), [shown, setShown] = useState(() => plans.map((p) => p.price)), [done, setDone] = useState(-1);
  const root = useRef<HTMLDivElement>(null), btns = useRef<Array<HTMLButtonElement | null>>([]);
  const priceOf = (p: PricingPlan, y: boolean) => (y ? Math.round(p.price * (1 - yearlyDiscount)) : p.price);

  const set = (y: boolean) => {
    if (y === yr) return; setYr(y); tone("triangle", y ? 700 : 500, y ? 1000 : 700, 0.12, 0.03);
    const from = shown.slice(), to = plans.map((p) => priceOf(p, y));
    tween(0, 1, 600, (k) => setShown(from.map((v, i) => v + (to[i] - v) * k)));
  };
  const choose = async (i: number) => {
    const p = plans[i], b = btns.current[i], h = root.current;
    if (p.featured && b && h && !prefersReducedMotion()) { const r = b.getBoundingClientRect(), hr = h.getBoundingClientRect(); burst(h, r.left - hr.left + r.width / 2, r.top - hr.top, { n: 26 }); }
    setDone(i); window.setTimeout(() => setDone((d) => (d === i ? -1 : d)), 1300); await onChoose?.(p, yr, priceOf(p, yr));
  };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-pricing-page dsh", className)} style={accentVars(accent, style)}>
      <div className="prW">
        <header className="prH"><h4>{title}</h4>
          <div className={cn("prTg", yr && "yr")} role="group" aria-label={L.period}><i /><button type="button" aria-pressed={!yr} onClick={() => set(false)}>{L.monthly}</button><button type="button" aria-pressed={yr} onClick={() => set(true)}>{L.yearly} <em>−{Math.round(yearlyDiscount * 100)}%</em></button></div>
        </header>
        <div className="prG">
          {plans.map((p, i) => (
            <section key={p.name} className={cn("prC", p.featured && "ft")}>
              {p.featured && <span className="bd">{L.popular}</span>}
              <h5>{p.name}<small>{p.description}</small></h5>
              <div className="prPx"><b>{p.price ? format(shown[i]) : L.free}</b><span>{p.price ? L.perMonth : ""}</span></div>
              <div className="prSv">{yr && p.price ? L.save(format((p.price - priceOf(p, true)) * 12)) : ""}</div>
              <ul>{p.features.map((x) => <li key={x}>{x}</li>)}{p.missing?.map((x) => <li key={x} className="no">{x}</li>)}</ul>
              <button ref={(el) => { btns.current[i] = el; }} type="button" className="cta" onClick={() => choose(i)}>{done === i ? L.done : p.cta}</button>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
