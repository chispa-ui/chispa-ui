"use client";
import { useEffect, useRef, useState } from "react";
import { spark, walk } from "../../lib/dash";
import { burst } from "../../lib/burst";
import { sfx, tone } from "../../lib/sound";
import { accentVars, cn, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "../../styles/dash.css";
import "../../styles/s7.css";
import "./expandable-table.css";

export interface ProjectTask { title: string; done: boolean }
export interface ProjectActivity { text: string; when: string }

export interface Project {
  id: string;
  name: string;
  client: string;
  /** Llave del grupo al que pertenece. */
  group: string;
  tasks: ProjectTask[];
  /** Días que faltan para la entrega (negativo si ya se entregó). */
  dueInDays: number;
  team: string[];
  /** Serie de gasto para la mini gráfica. */
  spend?: number[];
  activity?: ProjectActivity[];
}

export interface ProjectGroup { key: string; label: string; color: string }

export interface ExpandableTableProps extends ChispaBaseProps {
  title?: string;
  subtitle?: string;
  projects?: Project[];
  groups?: ProjectGroup[];
  /** Filas abiertas al inicio. */
  defaultOpen?: string[];
  /** Fecha desde la que se cuentan los días de entrega. */
  today?: Date;
  /** Días o menos para marcar la entrega en rojo. */
  urgentDays?: number;
  onTaskToggle?: (project: Project, taskIndex: number, done: boolean) => void;
  labels?: {
    expandAll?: string; collapseAll?: string; project?: string; progress?: string; team?: string; due?: string; spend?: string; tasks?: (done: number, total: number) => string; activity?: string; detail?: string;
    dueIn?: (d: number) => string; dueSoon?: (d: number) => string; delivered?: (d: number) => string;
  };
}

const TK = ["Investigación con usuarios", "Arquitectura de información", "Diseño visual", "Prototipo interactivo", "Pruebas de usabilidad", "Entrega a desarrollo", "Ajustes finales"];
const ACT: ProjectActivity[] = [{ text: "Ana subió 12 pantallas nuevas", when: "hace 2 h" }, { text: "El cliente aprobó la paleta", when: "ayer" }, { text: "Se movió la entrega 2 días", when: "hace 3 d" }];
const mk = (id: string, name: string, client: string, group: string, done: number[], dueInDays: number, team: string[], i: number): Project => ({ id, name, client, group, tasks: done.map((d, j) => ({ title: TK[j], done: !!d })), dueInDays, team, spend: walk(14, 20, 0.4, i + 3, 0.02), activity: ACT });
const PROJECTS: Project[] = [
  mk("p1", "Rediseño de app bancaria", "Banca Nova", "cu", [1, 1, 1, 0, 0], 3, ["Ana García", "Luis Pérez", "Sofía Cruz"], 0), mk("p2", "Tienda en línea de café", "Café Altura", "cu", [1, 1, 0, 0, 0, 0], 9, ["Diego Ramírez", "Valeria Torres"], 1),
  mk("p3", "Identidad para festival", "Festival Sonora Viva", "cu", [1, 1, 1, 1, 0], 1, ["Mateo Flores", "Regina Díaz", "Emilio Reyes", "Camila Ortiz"], 2), mk("p4", "Panel de logística", "Rutas del Norte", "rv", [1, 1, 1, 1, 1, 0], 5, ["Santiago Gómez", "Ximena López"], 3),
  mk("p5", "App de citas médicas", "Clínica Sana", "rv", [1, 1, 1, 1, 1, 1, 0], 12, ["Iker Morales", "Renata Castillo", "Ana García"], 4), mk("p6", "Sitio para despacho", "Castillo & Asociados", "ok", [1, 1, 1, 1], -6, ["Leonardo Rivera"], 5),
  mk("p7", "Catálogo de muebles", "Casa Madera", "ok", [1, 1, 1, 1, 1], -14, ["Fernanda Cruz", "Tadeo Hernández"], 6),
];
const GROUPS: ProjectGroup[] = [{ key: "cu", label: "En curso", color: "#0ea5e9" }, { key: "rv", label: "En revisión", color: "#f59e0b" }, { key: "ok", label: "Terminados", color: "#22c55e" }];

const avatar = (n: string) => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 70% 62%)`; };
const ini = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
const Chev = ({ down }: { down?: boolean }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d={down ? "m6 9 6 6 6-6" : "m9 6 6 6-6 6"} /></svg>;

/** Tabla de proyectos agrupada por estado, con encabezados que se pliegan. Cada fila trae avance, equipo, entrega con alerta y gráfica de gasto; al abrirla despliega sus tareas (marcarlas mueve el avance) y la actividad reciente. Botón para expandir todo y manejo completo con teclado. */
export function ExpandableTable({
  title = "Proyectos del estudio", subtitle = "Agrupados por estado; abre una fila para ver tareas y actividad", projects = PROJECTS, groups = GROUPS, defaultOpen = ["p1"], today = new Date(2026, 11, 16),
  urgentDays = 3, onTaskToggle, labels = {}, accent = "#0ea5e9", skin = "dia", className, style,
}: ExpandableTableProps) {
  const L = {
    expandAll: "Expandir todo", collapseAll: "Contraer todo", project: "Proyecto", progress: "Avance", team: "Equipo", due: "Entrega", spend: "Gasto", tasks: (d: number, t: number) => `Tareas · ${d}/${t}`, activity: "Actividad", detail: "Ver detalle",
    dueIn: (d: number) => `En ${d} días`, dueSoon: (d: number) => `Vence en ${d} d`, delivered: (d: number) => `Entregado hace ${d} d`, ...labels,
  };
  const [data, setData] = useState(projects), [open, setOpen] = useState(() => new Set(defaultOpen)), [closed, setClosed] = useState<Set<string>>(new Set());
  const root = useRef<HTMLDivElement>(null), rowRefs = useRef(new Map<string, HTMLDivElement>());
  useEffect(() => setData(projects), [projects]);

  const pct = (p: Project) => (p.tasks.length ? Math.round((p.tasks.filter((t) => t.done).length / p.tasks.length) * 100) : 0);
  const date = (d: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + d).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
  const toggle = (id: string) => { const on = !open.has(id); tone("sine", on ? 520 : 420, on ? 780 : 300, 0.1, 0.04); setOpen((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; }); };
  const all = open.size === data.length;
  const order = groups.flatMap((g) => (closed.has(g.key) ? [] : data.filter((p) => p.group === g.key)));

  const task = (p: Project, j: number, done: boolean) => {
    const next = { ...p, tasks: p.tasks.map((t, k) => (k === j ? { ...t, done } : t)) };
    setData((d) => d.map((x) => (x.id === p.id ? next : x)));
    onTaskToggle?.(next, j, done);
    if (done && pct(next) === 100) { const r = rowRefs.current.get(p.id)?.getBoundingClientRect(), h = root.current!.getBoundingClientRect(); if (r) burst(root.current!, r.left - h.left + r.width * 0.4, r.top - h.top + 20, { n: 20 }); sfx("chime", 1.3); } else sfx("tick");
  };
  const keys = (e: React.KeyboardEvent<HTMLDivElement>, p: Project) => {
    const isOpen = open.has(p.id);
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(p.id); }
    if (e.key === "ArrowRight" && !isOpen) toggle(p.id);
    if (e.key === "ArrowLeft" && isOpen) toggle(p.id);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const i = order.findIndex((x) => x.id === p.id) + (e.key === "ArrowDown" ? 1 : -1); const n = order[i]; if (n) rowRefs.current.get(n.id)?.focus(); }
  };

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-expandable-table dsh s7", className)} style={accentVars(accent, style)}>
      <div className="exW">
        <div className="exTop"><h4>{title}{subtitle && <small>{subtitle}</small>}</h4><button type="button" className="btn g" aria-pressed={all} onClick={() => { setOpen(all ? new Set() : new Set(data.map((p) => p.id))); setClosed(new Set()); }}>{all ? L.collapseAll : L.expandAll}</button></div>
        <div className="exHd"><span /><span>{L.project}</span><span>{L.progress}</span><span>{L.team}</span><span>{L.due}</span><span>{L.spend}</span></div>
        <div className="exSc">
          {groups.map((g) => {
            const list = data.filter((p) => p.group === g.key), isClosed = closed.has(g.key);
            return (
              <section className="exG" key={g.key}>
                <button type="button" className="exGh" aria-expanded={!isClosed} style={{ ["--c" as string]: g.color }} onClick={() => setClosed((s) => { const n = new Set(s); if (n.has(g.key)) n.delete(g.key); else n.add(g.key); return n; })}><Chev down /><i />{g.label}<span>{list.length}</span></button>
                <div className={cn("exGb", isClosed && "cl")}><div role="rowgroup">
                  {list.map((p) => {
                    const isOpen = open.has(p.id), v = pct(p), done = p.tasks.filter((t) => t.done).length;
                    return (
                      <div key={p.id}>
                        <div ref={(el) => { if (el) rowRefs.current.set(p.id, el); else rowRefs.current.delete(p.id); }} className="exR" role="row" tabIndex={0} aria-expanded={isOpen} onClick={() => toggle(p.id)} onKeyDown={(e) => keys(e, p)}>
                          <span className="exTg" aria-hidden="true" title={L.detail}><Chev /></span>
                          <div className="exN"><b>{p.name}</b><small>{p.client}</small></div>
                          <div className="exPr"><div><i style={{ width: `${v}%` }} /></div><span>{v}%</span></div>
                          <div className="exAv">{p.team.slice(0, 3).map((n) => <i key={n} style={{ ["--c" as string]: avatar(n) }} title={n}>{ini(n)}</i>)}{p.team.length > 3 && <i style={{ ["--c" as string]: "#64748b" }}>+{p.team.length - 3}</i>}</div>
                          <div className="exDu">{date(p.dueInDays)}{p.dueInDays < 0 ? <small>{L.delivered(-p.dueInDays)}</small> : p.dueInDays <= urgentDays ? <small className="hot">{L.dueSoon(p.dueInDays)}</small> : <small>{L.dueIn(p.dueInDays)}</small>}</div>
                          <div className="exSp">{p.spend && p.spend.length > 1 && <svg viewBox="0 0 90 28" aria-hidden="true"><path d={spark(p.spend, 90, 28, 3)} fill="none" stroke="var(--ac)" strokeWidth="1.8" /></svg>}</div>
                        </div>
                        <div className={cn("exD", isOpen && "on")}><div><div className="exDi">
                          <div><h5>{L.tasks(done, p.tasks.length)}</h5><div className="exTk">{p.tasks.map((t, j) => <label key={j}><input type="checkbox" checked={t.done} tabIndex={isOpen ? 0 : -1} onChange={(e) => task(p, j, e.target.checked)} /><span>{t.title}</span></label>)}</div></div>
                          {p.activity && p.activity.length > 0 && <div><h5>{L.activity}</h5><ul className="exAc">{p.activity.map((a, k) => <li key={k}>{a.text}<small>{a.when}</small></li>)}</ul></div>}
                        </div></div></div>
                      </div>
                    );
                  })}
                </div></div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
