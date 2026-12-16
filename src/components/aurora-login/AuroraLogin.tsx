"use client";
import { useId, useRef, useState, type FormEvent } from "react";
import { sfx, tone } from "../../lib/sound";
import { useFrameLoop } from "../../lib/useFrameLoop";
import { accentVars, cn, prefersReducedMotion, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "../../styles/dash.css";
import "./aurora-login.css";

export interface AuroraLoginProps extends ChispaBaseProps {
  brand?: string;
  quote?: string;
  author?: string;
  defaultEmail?: string;
  /** Colores de la aurora. */
  colors?: string[];
  /** Valida las credenciales. Devuelve true para entrar; false o un error muestra el mensaje de error. */
  onLogin?: (email: string, password: string, remember: boolean) => boolean | Promise<boolean>;
  onPasskey?: () => void;
  onMagicLink?: (email: string) => void;
  onForgot?: () => void;
  onLogout?: () => void;
  labels?: { title?: string; subtitle?: string; passkey?: string; magicLink?: string; or?: string; email?: string; password?: string; show?: string; hide?: string; strength?: [string, string, string, string, string]; strengthHint?: string; badEmail?: string; noPassword?: string; wrong?: string; remember?: string; forgot?: string; submit?: string; checking?: string; welcome?: string; loading?: string; logout?: string };
}

const COLORS = ["#7c3aed", "#ec4899", "#22d3ee", "#f59e0b", "#4f46e5"];
const POS = [[0.2, 0.3], [0.75, 0.25], [0.5, 0.75], [0.85, 0.8], [0.15, 0.85]];
const okEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v);
const score = (v: string) => { let s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^\w]/.test(v)) s++; return s; };
const BAR = ["#e11d48", "#f97316", "#eab308", "#16a34a"];

/** Acceso a dos columnas: aurora animada con testimonio, y formulario con etiquetas flotantes, validación del correo, barra de seguridad de la contraseña, botón para mostrarla y un botón que se vuelve cargador y luego palomita antes de la bienvenida. */
export function AuroraLogin({ brand = "Estelar", quote = "“Pasamos de hojas de cálculo eternas a cerrar el mes en una tarde.”", author = "Daniela Ríos · Directora de operaciones", defaultEmail = "", colors = COLORS, onLogin, onPasskey, onMagicLink, onForgot, onLogout, labels = {}, accent = "#7c3aed", skin = "dia", className, style }: AuroraLoginProps) {
  const L = {
    title: "Bienvenido de vuelta", subtitle: "Entra para seguir donde te quedaste", passkey: "Llave de acceso", magicLink: "Enlace por correo", or: "o con tu correo", email: "Correo electrónico", password: "Contraseña", show: "Mostrar contraseña", hide: "Ocultar contraseña",
    strength: ["Muy débil", "Débil", "Aceptable", "Buena", "Excelente"] as [string, string, string, string, string], strengthHint: "usa 8+ caracteres, números y símbolos", badEmail: "Escribe un correo válido, por ejemplo juan@empresa.mx", noPassword: "Escribe tu contraseña",
    wrong: "Correo o contraseña incorrectos", remember: "Recordarme", forgot: "¿Olvidaste tu contraseña?", submit: "Entrar", checking: "Verificando", welcome: "¡Hola de nuevo!", loading: "Cargando tu espacio de trabajo…", logout: "Cerrar sesión", ...labels,
  };
  const id = useId();
  const [email, setEmail] = useState(defaultEmail), [pw, setPw] = useState(""), [show, setShow] = useState(false), [remember, setRemember] = useState(true), [bad, setBad] = useState(false), [msg, setMsg] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "in">("idle");
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), em = useRef<HTMLInputElement>(null), pwi = useRef<HTMLInputElement>(null), go = useRef<HTMLButtonElement>(null), out = useRef<HTMLButtonElement>(null);
  const s = score(pw);

  useFrameLoop(root, (_dt, t) => {
    const c = cv.current; if (!c) return; const w = c.clientWidth, h = c.clientHeight; if (!w) return;
    if (c.width !== Math.round(w / 2)) { c.width = Math.round(w / 2); c.height = Math.round(h / 2); }
    const g = c.getContext("2d")!, W2 = c.width, H2 = c.height, tt = prefersReducedMotion() ? 0 : t; g.globalCompositeOperation = "source-over"; g.fillStyle = "#0b0820"; g.fillRect(0, 0, W2, H2); g.globalCompositeOperation = "lighter";
    colors.forEach((col, i) => { const [x, y] = POS[i % POS.length], px = (x + Math.sin(tt * 0.3 + i * 1.7) * 0.18) * W2, py = (y + Math.cos(tt * 0.25 + i * 2.3) * 0.16) * H2, r = Math.max(W2, H2) * (0.45 + 0.1 * Math.sin(tt * 0.4 + i)); const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `${col}cc`); gr.addColorStop(1, `${col}00`); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); });
  }, true);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (state !== "idle") return;
    if (!okEmail(email)) { setBad(true); setMsg(L.badEmail); em.current?.focus(); go.current?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 }); return; }
    if (pw.length < 4) { setMsg(L.noPassword); pwi.current?.focus(); return; }
    setState("busy"); tone("sine", 400, 600, 0.2, 0.02);
    let ok = true;
    try { const [r] = await Promise.all([Promise.resolve(onLogin ? onLogin(email, pw, remember) : true), new Promise((res) => setTimeout(res, prefersReducedMotion() ? 100 : 1300))]); ok = r !== false; } catch { ok = false; }
    if (!ok) { setState("idle"); setMsg(L.wrong); go.current?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 }); return; }
    setState("done"); sfx("chime", 0.8); window.setTimeout(() => { setState("in"); window.setTimeout(() => out.current?.focus({ preventScroll: true }), 50); }, 500);
  };
  const logout = () => { setState("idle"); setPw(""); setMsg(""); onLogout?.(); pwi.current?.focus({ preventScroll: true }); };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-aurora-login dsh", className)} style={accentVars(accent, style)}>
      <div className="loA">
        <div className="loArt"><canvas ref={cv} aria-hidden="true" /><div className="loLg"><i />{brand}</div><div className="loQ"><p>{quote}</p><span><i />{author}</span></div></div>
        <form className="loF" noValidate onSubmit={submit}>
          <h4>{L.title}<small>{L.subtitle}</small></h4>
          <div className="loAlt">
            <button type="button" onClick={onPasskey}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M16 7l2 2M14 9l2 2" /></svg>{L.passkey}</button>
            <button type="button" onClick={() => onMagicLink?.(email)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>{L.magicLink}</button>
          </div>
          <div className="loOr">{L.or}</div>
          <div className={cn("loFd", okEmail(email) && "good", bad && "bad")}><input ref={em} type="email" id={`${id}e`} placeholder=" " autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setBad(false); }} /><label htmlFor={`${id}e`}>{L.email}</label><span className="ok" aria-hidden="true">✓</span></div>
          <div className="loFd">
            <input ref={pwi} type={show ? "text" : "password"} id={`${id}p`} placeholder=" " autoComplete="current-password" value={pw} onChange={(e) => { setPw(e.target.value); setMsg(e.target.value ? `${L.strength[score(e.target.value)]} · ${L.strengthHint}` : ""); }} />
            <label htmlFor={`${id}p`}>{L.password}</label>
            <button type="button" className="eye" aria-label={show ? L.hide : L.show} onClick={() => setShow((x) => !x)}>{show ? "🙈" : "👁"}</button>
            <div className="loSt" aria-hidden="true">{[0, 1, 2, 3].map((k) => <i key={k} style={{ background: k < s ? BAR[s - 1] : undefined }} />)}</div>
          </div>
          <div className="loSm" aria-live="polite">{msg}</div>
          <div className="loRw"><label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> {L.remember}</label><a href="#" onClick={(e) => { e.preventDefault(); onForgot?.(); }}>{L.forgot}</a></div>
          <button ref={go} type="submit" className={cn("loGo", state === "busy" && "busy", (state === "done" || state === "in") && "done")} aria-label={state === "busy" ? L.checking : undefined}><span>{L.submit}</span><i className="sp" /><i className="ck">✓</i></button>
          <div className={cn("loWel", state === "in" && "on")} aria-live="polite"><i>👋</i><b>{L.welcome}</b><span>{L.loading}</span><button ref={out} type="button" onClick={logout}>{L.logout}</button></div>
        </form>
      </div>
    </div>
  );
}
