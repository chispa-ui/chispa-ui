/**
 * Sonidos sintetizados con Web Audio. No hay archivos de audio: todo se genera en el navegador.
 * El sonido está apagado por defecto; enciéndelo con `setSoundEnabled(true)` tras un gesto del usuario.
 */
export type SfxName =
  | "tick"
  | "pop"
  | "whoosh"
  | "crumple"
  | "clunk"
  | "buzz"
  | "chime"
  | "chomp"
  | "zip"
  | "thud"
  | "shutter"
  | "motor"
  | "blow";

const state: { on: boolean; ctx: AudioContext | null; subs: Set<(on: boolean) => void> } = {
  on: false,
  ctx: null,
  subs: new Set(),
};

export function setSoundEnabled(on: boolean) {
  state.on = on;
  state.subs.forEach((f) => f(on));
}

export function isSoundEnabled() {
  return state.on;
}

export function onSoundChange(f: (on: boolean) => void) {
  state.subs.add(f);
  return () => {
    state.subs.delete(f);
  };
}

function audio() {
  if (typeof window === "undefined") return null;
  if (!state.ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    state.ctx = new C();
  }
  if (state.ctx.state === "suspended") void state.ctx.resume();
  return state.ctx;
}

/** Reproduce un efecto. `p` ajusta el tono de `chime`. */
export function sfx(name: SfxName, p = 1) {
  if (!state.on) return;
  try {
    const c = audio();
    if (!c) return;
    const t = c.currentTime;
    const g = c.createGain();
    g.connect(c.destination);
    const env = (a: number, d: number, v: number) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    };
    const osc = (type: OscillatorType, f: number, f2: number, dur: number) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    };
    const nz = (dur: number, type: BiquadFilterType, f: number, f2?: number, q?: number) => {
      const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource();
      s.buffer = b;
      const fl = c.createBiquadFilter();
      fl.type = type;
      fl.frequency.setValueAtTime(f, t);
      if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
      fl.Q.value = q || 1;
      s.connect(fl);
      fl.connect(g);
      s.start(t);
      s.stop(t + dur);
    };
    const sounds: Record<SfxName, () => void> = {
      tick: () => { env(0.002, 0.025, 0.12); osc("square", 2400, 0, 0.03); },
      pop: () => { env(0.002, 0.22, 0.6); nz(0.25, "lowpass", 4000, 250); osc("sine", 240, 55, 0.18); },
      whoosh: () => { env(0.18, 0.55, 0.22); nz(0.75, "bandpass", 280, 2600, 0.9); },
      crumple: () => { env(0.01, 0.4, 0.28); nz(0.45, "highpass", 1400, 4200, 0.6); },
      clunk: () => { env(0.004, 0.35, 0.55); osc("sine", 150, 48, 0.35); nz(0.09, "lowpass", 900); },
      buzz: () => { env(0.01, 0.32, 0.12); osc("sawtooth", 105, 95, 0.32); },
      chime: () => { env(0.004, 0.7, 0.18); osc("sine", 660 * p, 0, 0.7); osc("sine", 990 * p, 0, 0.7); },
      chomp: () => { env(0.004, 0.1, 0.4); nz(0.11, "lowpass", 1300, 350); },
      zip: () => { env(0.02, 0.45, 0.16); nz(0.5, "bandpass", 1800, 5200, 5); },
      thud: () => { env(0.003, 0.18, 0.4); osc("sine", 110, 60, 0.18); },
      shutter: () => { env(0.002, 0.12, 0.4); nz(0.12, "highpass", 3000, 6000, 0.7); osc("square", 1800, 0, 0.02); },
      motor: () => { env(0.05, 1.1, 0.08); osc("sawtooth", 70, 90, 1.15); },
      blow: () => { env(0.08, 0.5, 0.25); nz(0.6, "lowpass", 900, 300, 0.6); },
    };
    sounds[name]?.();
  } catch {
    /* el audio nunca debe romper la interfaz */
  }
}

/**
 * Tono sintetizado simple para efectos propios (respeta el interruptor de sonido).
 * `f2` hace un barrido de frecuencia; `delay` está en segundos.
 */
export function tone(type: OscillatorType, f1: number, f2: number, dur: number, vol = 0.14, delay = 0) {
  if (!state.on) return;
  try {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + delay, g = c.createGain(), o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.04, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch { /* sin audio */ }
}

/** Ráfaga de ruido filtrado (vapor, aplausos, chispazos). Respeta el interruptor de sonido. */
export function noise(dur: number, vol = 0.2, freq = 1200, q = 0.7, delay = 0) {
  if (!state.on) return;
  try {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + delay, b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  } catch { /* sin audio */ }
}

/** Rechinido de hule. */
export const squeak = () => { tone("sine", 900, 1500, 0.12, 0.08); tone("sine", 1400, 900, 0.1, 0.06, 0.1); };
/** Clic mecánico de tecla. */
export const clack = () => { tone("square", 3200, 900, 0.025, 0.08); tone("triangle", 180, 90, 0.06, 0.12, 0.015); };
