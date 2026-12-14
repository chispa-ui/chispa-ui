/**
 * Ámbito de animación: temporizadores, cuadros y escuchas que se cancelan juntos
 * cuando el componente se desmonta. Lo usan los componentes con animaciones largas.
 */
export interface Scope {
  /** `false` después de `dispose()`. Revísalo después de cada `await`. */
  readonly alive: boolean;
  sleep: (ms: number) => Promise<void>;
  timeout: (fn: () => void, ms: number) => number;
  interval: (fn: () => void, ms: number) => number;
  raf: (fn: FrameRequestCallback) => number;
  /** Agrega una escucha que se quita sola al desmontar. */
  on: <K extends keyof HTMLElementEventMap>(el: EventTarget, type: K | string, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions) => void;
  /** Agrega una limpieza propia. */
  add: (fn: () => void) => void;
  dispose: () => void;
}

export function createScope(): Scope {
  let alive = true;
  const t = new Set<number>(), iv = new Set<number>(), f = new Set<number>(), extra: Array<() => void> = [];
  const s: Scope = {
    get alive() { return alive; },
    sleep: (ms) => new Promise((r) => { const id = window.setTimeout(() => { t.delete(id); if (alive) r(); }, ms); t.add(id); }),
    timeout: (fn, ms) => { const id = window.setTimeout(() => { t.delete(id); if (alive) fn(); }, ms); t.add(id); return id; },
    interval: (fn, ms) => { const id = window.setInterval(() => alive && fn(), ms); iv.add(id); return id; },
    raf: (fn) => { const id = requestAnimationFrame((ts) => { f.delete(id); if (alive) fn(ts); }); f.add(id); return id; },
    on: (el, type, fn, opts) => { el.addEventListener(type, fn as EventListener, opts); extra.push(() => el.removeEventListener(type, fn as EventListener, opts)); },
    add: (fn) => { extra.push(fn); },
    dispose: () => {
      alive = false;
      t.forEach(clearTimeout); iv.forEach(clearInterval); f.forEach(cancelAnimationFrame);
      extra.splice(0).forEach((fn) => fn());
    },
  };
  return s;
}

/** Busca un elemento por su `data-k` dentro de `root`. */
export function q<T extends Element = HTMLElement>(root: ParentNode, k: string): T {
  const el = root.querySelector<T>(`[data-k="${k}"]`);
  if (!el) throw new Error(`Chispa UI: falta el elemento ${k}`);
  return el;
}

/** Color de marca efectivo del componente. */
export const acOf = (el: Element, fallback = "#ff4d2e") => getComputedStyle(el).getPropertyValue("--ac").trim() || fallback;

export const SVG_NS = "http://www.w3.org/2000/svg";
