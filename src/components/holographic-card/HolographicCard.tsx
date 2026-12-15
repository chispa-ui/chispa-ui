"use client";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { burst } from "../../lib/burst";
import { sfx, tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { accentVars, cn, svgId, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./holographic-card.css";

export interface HolographicCardProps extends ChispaBaseProps {
  /** Marca arriba a la izquierda. */
  brand?: string;
  /** Folio arriba a la derecha. */
  number?: string;
  /** Título grande del frente. */
  title?: string;
  /** Línea chica bajo el título (nombre, año…). */
  holder?: string;
  /** Emblema del centro; por defecto una estrella holográfica. */
  emblem?: ReactNode;
  /** Título del reverso. */
  backTitle?: string;
  /** Lista del reverso. */
  benefits?: string[];
  /** Contenido extra del reverso (por ejemplo un QR real). */
  backExtra?: ReactNode;
  onFlip?: (back: boolean) => void;
  labels?: { hint?: string; front?: string; back?: string; aria?: string };
}

/** Tarjeta holográfica de socio: el brillo arcoíris y los destellos siguen al cursor, la tarjeta se inclina en 3D y se voltea para mostrar el reverso. */
export function HolographicCard({
  brand = "Chispa Club", number = "Nº 0042", title = "Socio fundador", holder = "JUAN · 2026 · ∞", emblem, backTitle = "Beneficios",
  benefits = ["Acceso a todos los componentes Pro", "Actualizaciones de por vida", "Canal privado con el equipo"], backExtra, onFlip, labels = {},
  accent = "#a855f7", skin = "noche", className, style,
}: HolographicCardProps) {
  const L = { hint: "Mueve el cursor sobre la tarjeta · clic para voltear", front: `Frente: ${title.toLowerCase()}`, back: `Reverso: ${backTitle.toLowerCase()}`, aria: `Tarjeta de ${title.toLowerCase()}; actívala para voltearla`, ...labels };
  const u = svgId(useId());
  const [flip, setFlip] = useState(false), [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const m = useRef({ tx: 0, ty: 0, rx: 0, ry: 0, o: 0, hover: false });

  // Código QR decorativo (no es un código real).
  const qr = useMemo(() => {
    const out: ReactNode[] = [];
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      const on = f ? (x % 6 === 0 || y % 6 === 0 || (x % 6 > 1 && x % 6 < 5 && y % 6 > 1 && y % 6 < 5)) && !(x === 7 || y === 7 || x === 13 || y === 13) : (x * 7 + y * 13 + x * y) % 3 === 0;
      if (on && !(f && ((x === 6 && y > 6) || (y === 6 && x > 6)))) out.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#111" />);
    }
    return out;
  }, []);

  useFrameLoop(root, (dt, t) => {
    const s = m.current, C = card.current; if (!C) return;
    if (!s.hover) { s.tx = Math.sin(t * 0.8) * 0.28; s.ty = Math.cos(t * 0.6) * 0.18; }
    const k = dt === 0 ? 1 : 1 - Math.pow(0.002, dt);
    s.rx += (s.ty - s.rx) * k; s.ry += (s.tx - s.ry) * k; s.o += ((s.hover ? 1 : 0.45) - s.o) * k;
    C.style.setProperty("--rx", `${(-s.rx * 22).toFixed(2)}deg`); C.style.setProperty("--ry", `${(s.ry * 26).toFixed(2)}deg`);
    C.style.setProperty("--px", `${(50 + s.ry * 90).toFixed(1)}%`); C.style.setProperty("--py", `${(50 + s.rx * 90).toFixed(1)}%`); C.style.setProperty("--o", s.o.toFixed(3));
  });

  const toggle = () => {
    const f = !flip; setFlip(f); setTouched(true); sfx("whoosh", 0.5); tone("sine", 500, 1200, 0.2, 0.03); onFlip?.(f);
    if (f && wrap.current && root.current) {
      const r = wrap.current.getBoundingClientRect(), h = root.current.getBoundingClientRect();
      burst(root.current, r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, { n: 22, colors: ["#ffe29a", "#ff9ad5", "#8fd3ff", "#c4b5fd"] });
    }
  };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-holographic-card cgS", className)} style={accentVars(accent, style)}>
      <div ref={wrap} className="hoW"
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); Object.assign(m.current, { tx: (e.clientX - r.left) / r.width - 0.5, ty: (e.clientY - r.top) / r.height - 0.5, hover: true }); }}
        onPointerLeave={() => { m.current.hover = false; }}>
        <div ref={card} className={cn("hoC", flip && "flip")} tabIndex={0} role="button" aria-pressed={flip} aria-label={L.aria} onClick={toggle}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}>
          <div className="hoF" aria-hidden={flip}>
            <header><span>{brand}</span><span>{number}</span></header>
            <div className="em">
              {emblem ?? (
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <defs><linearGradient id={`${u}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe29a" /><stop offset=".5" stopColor="#ff9ad5" /><stop offset="1" stopColor="#8fd3ff" /></linearGradient></defs>
                  <circle cx="50" cy="50" r="40" fill="none" stroke={`url(#${u}g)`} strokeWidth="2" strokeDasharray="3 5" />
                  <path d="M50 10 L58 42 L90 50 L58 58 L50 90 L42 58 L10 50 L42 42Z" fill={`url(#${u}g)`} /><circle cx="50" cy="50" r="7" fill="#fff" />
                </svg>
              )}
            </div>
            <footer><b>{title}</b><span>{holder}</span></footer>
            <div className="hoHolo" /><div className="hoSp" /><div className="hoGl" />
          </div>
          <div className="hoB" aria-hidden={!flip}>
            <b>{backTitle}</b>
            <ul>{benefits.map((b) => <li key={b}>{b}</li>)}</ul>
            {backExtra ?? <svg className="qr" viewBox="0 0 21 21" aria-hidden="true">{qr}</svg>}
          </div>
        </div>
      </div>
      <div className="hoTip" aria-live="polite">{touched ? (flip ? L.back : L.front) : L.hint}</div>
    </div>
  );
}
