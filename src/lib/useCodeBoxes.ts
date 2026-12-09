"use client";
import { useCallback, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ChangeEvent } from "react";
import { sfx } from "./sound";

/**
 * Casillas de código de un dígito: avanza solo al escribir, regresa con Retroceso
 * y acepta pegar el código completo en cualquier casilla.
 */
export function useCodeBoxes(length: number, onComplete?: (code: string) => void) {
  const [vals, setVals] = useState<string[]>(() => Array(length).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const set = useCallback(
    (next: string[]) => {
      setVals(next);
      if (next.every(Boolean)) onComplete?.(next.join(""));
    },
    [onComplete],
  );
  const clear = useCallback(() => {
    setVals(Array(length).fill(""));
    // espera a que las casillas se vuelvan a habilitar antes de enfocar
    setTimeout(() => refs.current[0]?.focus(), 30);
  }, [length]);
  const bind = (i: number) => ({
    ref: (el: HTMLInputElement | null) => { refs.current[i] = el; },
    value: vals[i] ?? "",
    inputMode: "numeric" as const,
    maxLength: 1,
    autoComplete: i === 0 ? "one-time-code" : "off",
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const d = e.target.value.replace(/\D/g, "").slice(-1);
      const next = [...vals];
      next[i] = d;
      if (d) { sfx("tick"); refs.current[i + 1]?.focus(); }
      set(next);
    },
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !vals[i] && i > 0) refs.current[i - 1]?.focus();
    },
    onPaste: (e: ClipboardEvent<HTMLInputElement>) => {
      const v = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
      if (!v) return;
      e.preventDefault();
      const next = Array.from({ length }, (_, k) => v[k] ?? "");
      refs.current[Math.min(v.length, length - 1)]?.focus();
      set(next);
    },
  });
  return { vals, code: vals.join(""), full: vals.every(Boolean), bind, clear };
}
