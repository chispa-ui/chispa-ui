"use client";
import { useEffect, useState } from "react";
import { rnd } from "./utils";

/** Cielo con estrellas que titilan. Solo se ve en la versión de noche. Se genera en el cliente para no romper SSR. */
export function Stars({ count = 26, className = "" }: { count?: number; className?: string }) {
  const [stars, setStars] = useState<Array<{ l: number; t: number; d: number }>>([]);
  useEffect(() => {
    setStars(Array.from({ length: count }, () => ({ l: rnd(2, 98), t: rnd(2, 50), d: rnd(0, 2.6) })));
  }, [count]);
  return (
    <div className={`ch-night ch-stars ${className}`} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {stars.map((s, i) => (
        <i key={i} style={{ left: `${s.l}%`, top: `${s.t}%`, animationDelay: `${s.d.toFixed(2)}s` }} />
      ))}
    </div>
  );
}
