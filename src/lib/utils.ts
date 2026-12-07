import type { CSSProperties } from "react";

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Une clases ignorando valores vacíos. */
export const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/** Bytes a texto legible: 840 KB, 1.2 MB. */
export const formatBytes = (b: number) =>
  b > 1048576 ? (b / 1048576).toFixed(1).replace(/\.0$/, "") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Centro de un rectángulo relativo a un contenedor. */
export const centerIn = (host: Element, r: DOMRect): [number, number] => {
  const h = host.getBoundingClientRect();
  return [r.left - h.left + r.width / 2, r.top - h.top + r.height / 2];
};

export type Skin = "dia" | "noche";

/** Props comunes a todos los componentes de Chispa UI. */
export interface ChispaBaseProps {
  /** Color de marca. Se derivan un tono claro y uno oscuro automáticamente. */
  accent?: string;
  /** Versión de día o de noche. */
  skin?: Skin;
  className?: string;
  style?: CSSProperties;
}

/** Variables CSS que pintan un componente con el color de marca. */
export const accentVars = (accent: string, style?: CSSProperties) =>
  ({ "--ac": accent, ...style }) as CSSProperties;

/** Convierte el id de React (`:r0:`) en uno válido para `url(#...)` de SVG. */
export const svgId = (id: string) => "ch" + id.replace(/[^a-zA-Z0-9_-]/g, "");
