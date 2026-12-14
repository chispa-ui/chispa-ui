"use client";
import { useEffect, useRef, type MouseEvent } from "react";
import { sfx } from "../../lib/sound";
import { accentVars, cn, prefersReducedMotion, type ChispaBaseProps } from "../../lib/utils";
import "./magnetic-letters-button.css";

export interface MagneticAction {
  label: string;
  onClick?: () => void;
  /** "a" principal, "b" secundario, "c" enlace con línea. */
  variant?: "a" | "b" | "c";
}

export interface MagneticLettersButtonProps extends ChispaBaseProps {
  title?: string;
  subtitle?: string;
  /** Botones que se acercan al cursor. Los de tipo "c" van en su propia fila. */
  actions?: MagneticAction[];
}

const Arrow = () => <span className="ar" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>;

function MagButton({ a }: { a: MagneticAction }) {
  const click = (e: MouseEvent<HTMLButtonElement>) => {
    const b = e.currentTarget, r = b.getBoundingClientRect(), x = (e.clientX || r.left + r.width / 2) - r.left, y = (e.clientY || r.top + r.height / 2) - r.top, d = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
    const s = document.createElement("i");
    s.className = "mgRip";
    s.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
    b.appendChild(s);
    s.animate([{ transform: "scale(0)", opacity: 1 }, { transform: "scale(1)", opacity: 0 }], { duration: 650, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => s.remove();
    sfx("tick");
    a.onClick?.();
  };
  return (
    <button type="button" className={cn("mgB", a.variant ?? "a")} aria-label={a.label} onClick={click}>
      <span className="in">
        <span className="lr" aria-hidden="true">{[...a.label].map((c, i) => <span key={i} style={{ transitionDelay: `${i * 18}ms` }}><i>{c}</i><i>{c}</i></span>)}</span>
        <Arrow />
      </span>
      {a.variant === "c" && <i className="ln" />}
    </button>
  );
}

/** Botones magnéticos: se acercan al cursor y, al pasar encima, sus letras ruedan una por una. Al dar clic dejan una onda. */
export function MagneticLettersButton({ title = "Lanza tu tienda hoy", subtitle = "Pasa el cursor cerca: los botones te siguen", actions = [{ label: "Empezar gratis", variant: "a" }, { label: "Ver demo", variant: "b" }, { label: "Hablar con ventas", variant: "c" }], accent = "#7c3aed", skin = "noche", className, style }: MagneticLettersButtonProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const st = root.current!;
    if (prefersReducedMotion() || !matchMedia("(pointer:fine)").matches) return;
    const btns = () => [...st.querySelectorAll<HTMLElement>(".mgB")];
    const move = (e: PointerEvent) => btns().forEach((b) => {
      const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), dist = Math.hypot(dx, dy), R = Math.max(r.width, r.height) * 0.5 + 70;
      const inn = b.querySelector<HTMLElement>(".in")!;
      if (dist < R) { const k = 1 - dist / R; b.style.transform = `translate(${dx * 0.28 * k}px,${dy * 0.36 * k}px)`; inn.style.transform = `translate(${dx * 0.12 * k}px,${dy * 0.14 * k}px)`; }
      else { b.style.transform = ""; inn.style.transform = ""; }
    });
    const leave = () => btns().forEach((b) => { b.style.transform = ""; b.querySelector<HTMLElement>(".in")!.style.transform = ""; });
    st.addEventListener("pointermove", move);
    st.addEventListener("pointerleave", leave);
    return () => { st.removeEventListener("pointermove", move); st.removeEventListener("pointerleave", leave); };
  }, []);
  const row = actions.filter((a) => a.variant !== "c"), links = actions.filter((a) => a.variant === "c");
  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-magnetic-letters-button", className)} style={accentVars(accent, style)}>
      <div className="mgW">
        <h4>{title}</h4>
        {subtitle && <p>{subtitle}</p>}
        <div className="mgRow">{row.map((a) => <MagButton key={a.label} a={a} />)}</div>
        {links.map((a) => <MagButton key={a.label} a={a} />)}
      </div>
    </div>
  );
}
