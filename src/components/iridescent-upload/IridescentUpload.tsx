"use client";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { burst } from "../../lib/burst";
import { sfx } from "../../lib/sound";
import { accentVars, centerIn, cn, formatBytes, rnd, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/iridescent.css";
import "./iridescent-upload.css";

export interface IridescentUploadProps extends ChispaBaseProps {
  /** Sube el archivo de verdad; llama a `onProgress(0..100)`. Sin él, el progreso es simulado. */
  upload?: (file: File, onProgress: (percent: number) => void) => Promise<void>;
  onComplete?: (file: { name: string; size: number }) => void;
  /** Filas visibles a la vez. */
  maxRows?: number;
  accept?: string;
  multiple?: boolean;
  showDemo?: boolean;
  labels?: {
    title?: string;
    drop?: string;
    dropSub?: string;
    none?: string;
    summary?: (done: number, total: number) => string;
    ready?: string;
    demo?: string;
    inputAria?: string;
  };
}

interface Item { id: number; name: string; size: number; file?: File }

export function IridescentUpload({
  upload,
  onComplete,
  maxRows = 2,
  accept,
  multiple = true,
  showDemo = true,
  labels = {},
  accent = "#8b5cf6",
  skin = "dia",
  className,
  style,
}: IridescentUploadProps) {
  const L = {
    title: "Sube tus documentos",
    drop: "Suelta aquí o elige archivos",
    dropSub: "PDF, imágenes o ZIP · hasta 50 MB",
    none: "Sin archivos",
    summary: (d: number, t: number) => `${d} de ${t} listos`,
    ready: "listo",
    demo: "Probar con ejemplos",
    inputAria: "Elegir archivos",
    ...labels,
  };
  const root = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const [items, setItems] = useState<Item[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [over, setOver] = useState(false);

  const add = (name: string, size: number, file?: File) => {
    const id = ++nextId.current;
    setItems((x) => [...x, { id, name, size, file }].slice(-maxRows));
  };
  const addFiles = (fs: FileList | File[] | null | undefined) =>
    Array.from(fs ?? []).slice(0, maxRows).forEach((f) => add(f.name, f.size, f));

  const finish = (it: Item, el: HTMLElement) => {
    setDone((d) => new Set(d).add(it.id));
    sfx("chime", 1.3);
    const st = root.current;
    if (st) {
      const b = el.getBoundingClientRect(), [x, y] = centerIn(st, b);
      burst(st, x + b.width * 0.4, y, { n: 10, colors: ["#f0abfc", "#93c5fd", "#ffffff", accent], spread: 60, gravity: 40, round: true, min: 3, max: 6 });
    }
    onComplete?.({ name: it.name, size: it.size });
  };

  const onDrag = (e: DragEvent, on: boolean) => {
    e.preventDefault();
    setOver(on);
  };
  const nDone = items.filter((i) => done.has(i.id)).length;

  return (
    <div ref={root} className={cn("ch ch-irid ch-iru", className)} data-skin={skin} style={accentVars(accent, style)}>
      <i className="ch-gring" style={{ width: 300, height: 300, right: -90, bottom: -110 }} aria-hidden="true" />
      <i className="ch-gring" style={{ width: 160, height: 160, left: -50, top: -40, animationDirection: "reverse" }} aria-hidden="true" />
      <i className="ch-bub" style={{ width: 34, height: 34, left: "12%", bottom: "16%" }} aria-hidden="true" />
      <i className="ch-bub" style={{ width: 20, height: 20, right: "16%", top: "14%", animationDelay: "1s" }} aria-hidden="true" />
      <div className="ch-iru-c ch-glass">
        <h4>{L.title}</h4>
        <label
          className={cn("ch-iru-dz ch-glass", over && "is-over")}
          onDragEnter={(e) => onDrag(e, true)}
          onDragOver={(e) => onDrag(e, true)}
          onDragLeave={(e) => onDrag(e, false)}
          onDrop={(e) => { onDrag(e, false); addFiles(e.dataTransfer?.files); }}
        >
          <input
            type="file"
            multiple={multiple}
            accept={accept}
            aria-label={L.inputAria}
            onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
          />
          <span className="ch-iru-orb">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 17V6M7 11l5-5 5 5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <b>{L.drop}</b>
          <span>{L.dropSub}</span>
        </label>
        <div className="ch-iru-list">
          {items.map((it) => (
            <Row key={it.id} item={it} upload={upload} done={done.has(it.id)} readyText={L.ready} onDone={finish} />
          ))}
        </div>
        <div className="ch-iru-foot">
          <span role="status">{items.length ? L.summary(nDone, items.length) : L.none}</span>
          {showDemo && (
            <button
              type="button"
              onClick={() => {
                add("Estados-financieros-2026.pdf", 4404019);
                setTimeout(() => add("Identificacion-oficial.jpg", 1258291), 300);
              }}
            >
              {L.demo}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({
  item, upload, done, readyText, onDone,
}: {
  item: Item;
  upload?: IridescentUploadProps["upload"];
  done: boolean;
  readyText: string;
  onDone: (it: Item, el: HTMLElement) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    el.current?.animate([{ transform: "translateY(10px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 400, easing: "cubic-bezier(.3,1.5,.5,1)" });
    let stop = false, p = 0, target = 0, last = performance.now(), raf = 0;
    const real = !!(upload && item.file);
    const sp = rnd(20, 42);
    if (real) upload!(item.file!, (v) => { target = Math.max(target, Math.min(100, v)); }).then(() => { target = 100; }).catch(() => { stop = true; });
    const f = (now: number) => {
      if (stop) return;
      const dt = (now - last) / 1000;
      last = now;
      p = real ? (target >= 100 && p > 99.5 ? 100 : p + (target - p) * Math.min(1, dt * 6)) : Math.min(100, p + dt * sp);
      if (bar.current) bar.current.style.width = p + "%";
      setPct(Math.floor(p));
      if (p < 100) raf = requestAnimationFrame(f);
      else if (el.current) onDone(item, el.current);
    };
    raf = requestAnimationFrame(f);
    return () => { stop = true; cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={el} className={cn("ch-iru-row ch-glass", done && "is-done")}>
      <div className="ch-iru-t">
        <b>{item.name}</b>
        <span>{done ? `${formatBytes(item.size)} · ${readyText}` : `${pct}%`}</span>
      </div>
      <div className="ch-iru-p"><i ref={bar} /></div>
    </div>
  );
}
