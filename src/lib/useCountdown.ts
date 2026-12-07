"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Cuenta regresiva en segundos. `restart()` la vuelve a empezar. */
export function useCountdown(seconds: number, autoStart = true) {
  const [left, setLeft] = useState(autoStart ? seconds : 0);
  const t = useRef<ReturnType<typeof setInterval>>(undefined);
  const restart = useCallback(() => {
    clearInterval(t.current);
    setLeft(seconds);
    t.current = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          clearInterval(t.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }, [seconds]);
  useEffect(() => {
    if (autoStart) restart();
    return () => clearInterval(t.current);
  }, [autoStart, restart]);
  return { left, restart };
}
