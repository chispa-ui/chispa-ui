"use client";
import { useMemo, useRef, useState } from "react";
import { fmt, money, rng } from "../../lib/dash";
import { accentVars, cn, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "../../styles/dash.css";
import "./cohort-retention.css";

export interface Cohort {
  label: string;
  users: number;
  /** Porcentaje que regresó en cada semana (la semana 0 es 100). */
  retention: number[];
}

export interface CohortRetentionProps extends ChispaBaseProps {
  cohorts?: Cohort[];
  /** Ingreso promedio por usuario activo, para la vista de ingresos. */
  revenuePerUser?: number;
  /** Nivel de actividad de 0 a 4 por día, del más antiguo al más reciente (columnas de 7 días). */
  activity?: number[];
  months?: string[];
  format?: (n: number) => string;
  labels?: { retentionTitle?: string; retentionHint?: string; metric?: string; retention?: string; revenue?: string; cohort?: string; week?: (w: number) => string; users?: (n: string) => string; returned?: (p: number) => string; tipCohort?: (c: string, w: number) => string; tipUsers?: (a: string, b: string) => string; activityTitle?: string; activeDays?: (n: string) => string; less?: string; more?: string; days?: string[] };
}

const COHORTS: Cohort[] = (() => { const C = ["2 nov", "9 nov", "16 nov", "23 nov", "30 nov", "7 dic"], U = [1240, 1388, 1102, 1530, 1675, 1420], r = rng(5); return C.map((label, i) => ({ label, users: U[i], retention: Array.from({ length: 6 - i }, (_, w) => (w === 0 ? 100 : Math.max(6, Math.round(100 * Math.pow(0.62 + r() * 0.08 + i * 0.01, Math.pow(w, 0.8)))))) })); })();
const ACTIVITY = (() => { const days = 26 * 7, a = rng(12); return Array.from({ length: days }, (_, i) => { const v = a() * (i % 7 > 4 ? 0.4 : 1) * (0.6 + (i / days) * 0.6); return v > 0.75 ? 4 : v > 0.5 ? 3 : v > 0.28 ? 2 : v > 0.12 ? 1 : 0; }); })();
const LV = ["var(--g1)", "color-mix(in oklab,var(--ac) 30%,transparent)", "color-mix(in oklab,var(--ac) 55%,transparent)", "color-mix(in oklab,var(--ac) 78%,transparent)", "var(--ac)"];

/** Tabla triangular de cohortes: cada celda se pinta según qué tanto regresó esa generación, con tooltip y resaltado de fila y columna. Cambia entre retención e ingresos y abajo trae un calendario de actividad tipo mapa de calor. */
export function CohortRetention({ cohorts = COHORTS, revenuePerUser = 38, activity = ACTIVITY, months = ["jun", "jul", "ago", "sep", "oct", "nov", "dic"], format = money, labels = {}, accent = "#16a34a", skin = "dia", className, style }: CohortRetentionProps) {
  const L = {
    retentionTitle: "Retención por cohorte", retentionHint: "usuarios que regresan cada semana", metric: "Métrica", retention: "Retención", revenue: "Ingresos", cohort: "Cohorte", week: (w: number) => `S${w}`, users: (n: string) => `${n} usuarios`,
    returned: (p: number) => `${p}% regresó`, tipCohort: (c: string, w: number) => `Cohorte del ${c} · semana ${w}`, tipUsers: (a: string, b: string) => `${a} de ${b} usuarios`, activityTitle: "Actividad diaria", activeDays: (n: string) => `${n} días con actividad`,
    less: "Menos", more: "Más", days: ["", "L", "", "M", "", "V", ""], ...labels,
  };
  const [met, setMet] = useState<"r" | "i">("r"), [hov, setHov] = useState<[number, number] | null>(null), [tip, setTip] = useState({ x: 0, y: 0 });
  const card = useRef<HTMLElement>(null), table = useRef<HTMLDivElement>(null);
  const NW = Math.max(...cohorts.map((c) => c.retention.length));
  const active = useMemo(() => activity.filter((v) => v > 0).length, [activity]);

  const pickMet = (m: "r" | "i") => { if (m === met) return; setMet(m); table.current?.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 350 }); };
  const enter = (i: number, w: number, el: HTMLElement) => { const sr = card.current!.getBoundingClientRect(), q = el.getBoundingClientRect(); setHov([i, w]); setTip({ x: Math.min(sr.width - 190, q.left - sr.left), y: q.bottom - sr.top + 6 }); };
  const val = (c: Cohort, v: number) => (met === "r" ? `${v}%` : `$${fmt(Math.round((c.users * v) / 100 * revenuePerUser / 1000))}k`);
  const hc = hov ? cohorts[hov[0]] : null, hv = hov && hc ? hc.retention[hov[1]] : 0;

  return (
    <div data-skin={skin} className={cn("ch ch-cohort-retention dsh", className)} style={accentVars(accent, style)}>
      <div className="coA">
        <section ref={card} className="coC">
          <header>{L.retentionTitle} <small>{L.retentionHint}</small><div className="seg" role="group" aria-label={L.metric}><button type="button" aria-pressed={met === "r"} onClick={() => pickMet("r")}>{L.retention}</button><button type="button" aria-pressed={met === "i"} onClick={() => pickMet("i")}>{L.revenue}</button></div></header>
          <div ref={table} className={cn("coT", hov && "hv")} onPointerLeave={() => setHov(null)}>
            <table><tbody>
              <tr><th>{L.cohort}</th>{Array.from({ length: NW }, (_, w) => <th key={w}>{L.week(w)}</th>)}</tr>
              {cohorts.map((c, i) => (
                <tr key={c.label}>
                  <td className="lb">{c.label}<span>{L.users(fmt(c.users))}</span></td>
                  {Array.from({ length: NW }, (_, w) => { const v = c.retention[w]; if (v === undefined) return <td key={w} className="e" />; const k = v / 100; return (
                    <td key={w} className={hov && (hov[0] === i || hov[1] === w) ? "on" : undefined} style={{ background: `color-mix(in oklab,var(--ac) ${Math.round(8 + k * 92)}%,transparent)`, color: k > 0.5 ? "#fff" : "var(--ink)" }} onPointerEnter={(e) => enter(i, w, e.currentTarget)}>{val(c, v)}</td>); })}
                </tr>
              ))}
            </tbody></table>
          </div>
          <div className={cn("tip", hov && "on")} style={{ left: tip.x, top: tip.y }}>{hov && hc && <><b>{met === "r" ? L.returned(hv) : format((hc.users * hv) / 100 * revenuePerUser)}</b>{L.tipCohort(hc.label, hov[1])}<br />{L.tipUsers(fmt(Math.round((hc.users * hv) / 100)), fmt(hc.users))}</>}</div>
        </section>
        <section className="coC" style={{ gridTemplateRows: "auto auto" }}>
          <header>{L.activityTitle} <small>{L.activeDays(fmt(active))}</small><span className="coLg">{L.less} <i style={{ background: LV[0] }} /><i style={{ background: LV[1] }} /><i style={{ background: "color-mix(in oklab,var(--ac) 60%,transparent)" }} /><i style={{ background: LV[4] }} /> {L.more}</span></header>
          <div className="coH">
            <div className="dw">{L.days.map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="gr">{activity.map((lv, i) => <i key={i} style={{ background: LV[Math.max(0, Math.min(4, lv))], animationDelay: `${((i / activity.length) * 0.8).toFixed(2)}s` }} title={`${lv * 7}`} />)}</div>
            <div className="ms">{months.map((m) => <span key={m}>{m}</span>)}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
