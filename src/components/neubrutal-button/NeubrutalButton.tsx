"use client";
import { useRef, useState, type ReactNode } from "react";
import { burst } from "../../lib/burst";
import { acOf } from "../../lib/scope";
import { sfx, tone } from "../../lib/sound";
import { accentVars, centerIn, cn, prefersReducedMotion, type ChispaBaseProps } from "../../lib/utils";
import "./neubrutal-button.css";

export interface NeubrutalButtonProps extends ChispaBaseProps {
  /** Título. Lo que va entre asteriscos se resalta: `Vende *sin* complicarte`. */
  title?: string;
  subtitle?: string;
  label?: ReactNode;
  /** Las dos estampas de las esquinas. Vacío para ocultarlas. */
  stickers?: [ReactNode, ReactNode] | [];
  onClick?: () => void;
  message?: (count: number) => string;
}

/** Neubrutalismo: bordes negros gruesos, sombra dura que se aplana al presionar, estampas que brincan y confeti cuadrado. */
export function NeubrutalButton({ title = "Vende *sin* complicarte", subtitle = "Tu tienda lista en 10 minutos. Sin tarjeta.", label = "Empieza gratis", stickers = ["¡NUEVO!", <>HECHO<br />EN MX</>], onClick, message = (n) => (n === 1 ? "¡Cuenta creada! Revisa tu correo" : `¡Ya estás dentro! (${n} clics)`), accent = "#ffd43b", skin = "dia", className, style }: NeubrutalButtonProps) {
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  const click = () => {
    setN((x) => x + 1);
    sfx("pop");
    onClick?.();
    const st = root.current!;
    st.querySelectorAll<HTMLElement>(".nbSt").forEach((s, i) => {
      const t = getComputedStyle(s).transform;
      s.animate([{ transform: t }, { transform: `${t} translateY(-14px) rotate(${i ? -18 : 24}deg) scale(1.15)` }, { transform: t }], { duration: prefersReducedMotion() ? 10 : 420, delay: i * 60, easing: "cubic-bezier(.3,1.6,.5,1)" });
    });
    const [x, y] = centerIn(st, btn.current!.getBoundingClientRect());
    burst(st, x, y, { n: 14, spread: 90, gravity: 80, colors: ["#111111", acOf(st), "#ff90e8", "#7cf2b4"], min: 6, max: 10 });
  };
  const parts = title.split("*");
  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-neubrutal-button", className)} style={accentVars(accent, style)}>
      <div className="nbC">
        {stickers.length === 2 && <><span className="nbSt a" aria-hidden="true">{stickers[0]}</span><span className="nbSt b" aria-hidden="true">{stickers[1]}</span></>}
        <h4>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</h4>
        {subtitle && <p>{subtitle}</p>}
        <button ref={btn} type="button" className="nbB" onPointerDown={() => tone("square", 220, 160, 0.07, 0.08)} onClick={click}>
          {label} <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" /></svg>
        </button>
        <span className="nbN" aria-live="polite">{n ? message(n) : ""}</span>
      </div>
    </div>
  );
}
