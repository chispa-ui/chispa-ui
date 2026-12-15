"use client";
import { useMemo, useRef, useState } from "react";
import { sfx, tone } from "../../lib/sound";
import { useTilt } from "../../lib/useTilt";
import { accentVars, cn, type ChispaBaseProps } from "../../lib/utils";
import "../../styles/kit.css";
import "./appointment-booking.css";

export interface BookingService {
  name: string;
  price: number;
  /** Duración en minutos. */
  minutes: number;
}

export interface Booking {
  service: BookingService;
  date: Date;
  /** Hora elegida, p. ej. «10:30». */
  slot: string;
}

export interface AppointmentBookingProps extends ChispaBaseProps {
  services?: BookingService[];
  /** Cuántos días mostrar a partir de hoy. */
  days?: number;
  /** Días de la semana cerrados (0 = domingo). */
  closedWeekdays?: number[];
  /** Hora de apertura y de cierre (24 h) y minutos entre citas. */
  open?: number;
  close?: number;
  step?: number;
  /** Máximo de horarios por día. */
  maxSlots?: number;
  /** Dice si un horario ya está ocupado. Por defecto se simula una ocupación estable. */
  isTaken?: (date: Date, slot: string, service: BookingService) => boolean;
  onBook?: (booking: Booking) => void;
  /** Formato del precio. */
  format?: (n: number) => string;
  labels?: { service?: string; day?: string; time?: string; pickDay?: string; pick?: string; book?: (service: string, slot: string) => string; change?: string; reminder?: string; closed?: string };
}

const SERVICES: BookingService[] = [{ name: "Corte", price: 180, minutes: 30 }, { name: "Corte y barba", price: 250, minutes: 60 }, { name: "Barba", price: 120, minutes: 30 }, { name: "Tinte", price: 450, minutes: 90 }];
const seeded = (date: Date, slot: string, s: BookingService) => { let h = date.getDate() * 7 + s.name.length; for (const c of slot) h = (h * 31 + c.charCodeAt(0)) % 233280; h = (h * 9301 + 49297) % 233280; return h / 233280 < 0.35; };

/** Agenda de citas en tres toques: servicio, día (con fechas reales y días cerrados) y horario libre. Al confirmar, la tarjeta gira y muestra la cita con su hoja de calendario. */
export function AppointmentBooking({ services = SERVICES, days = 7, closedWeekdays = [0], open = 10, close = 19, step = 30, maxSlots = 16, isTaken = seeded, onBook, format = (n) => `$${n.toLocaleString("es-MX")}`, labels = {}, accent = "#7c2d12", skin = "dia", className, style }: AppointmentBookingProps) {
  const L = {
    service: "Servicio", day: "Día", time: "Horario", pickDay: "Elige un día para ver horarios", pick: "Elige un horario",
    book: (s: string, t: string) => `Reservar ${s.toLowerCase()} · ${t}`, change: "Cambiar cita", reminder: "Te mandamos un recordatorio un día antes", closed: "Cerrado", ...labels,
  };
  const dates = useMemo(() => { const t = new Date(); return Array.from({ length: days }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i)); }, [days]);
  const slots = useMemo(() => { const out: string[] = []; for (let m = open * 60; m < close * 60 && out.length < maxSlots; m += step) out.push(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`); return out; }, [open, close, step, maxSlots]);
  const [sv, setSv] = useState(0), [day, setDay] = useState<number | null>(() => { const i = dates.findIndex((d) => !closedWeekdays.includes(d.getDay())); return i < 0 ? null : i; });
  const [slot, setSlot] = useState<string | null>(null), [done, setDone] = useState(false);
  const root = useRef<HTMLDivElement>(null); useTilt(root);
  const service = services[sv];

  const confirm = () => {
    if (done) { setDone(false); setSlot(null); return; }
    if (day === null || !slot) return;
    setDone(true); sfx("chime", 1.2); onBook?.({ service, date: dates[day], slot });
  };
  const d = day !== null ? dates[day] : null;

  return (
    <div ref={root} data-skin={skin} className={cn("ch ch-appointment-booking cgS", className)} style={accentVars(accent, { gridTemplateRows: "1fr auto", ...style })}>
      <div className={cn("agBox glr lift", done && "done")} data-tilt="3" style={{ position: "relative" }}>
        <div className="agSv" role="group" aria-label={L.service}>
          {services.map((s, i) => <button key={s.name} type="button" aria-pressed={i === sv} onClick={() => { setSv(i); setSlot(null); }}>{s.name} · {format(s.price)}</button>)}
        </div>
        <div className="agDy" role="group" aria-label={L.day} style={{ gridTemplateColumns: `repeat(${Math.min(days, 7)},minmax(0,1fr))` }}>
          {dates.map((dt, i) => {
            const shut = closedWeekdays.includes(dt.getDay());
            return (
              <button key={i} type="button" disabled={shut} title={shut ? L.closed : undefined} aria-pressed={i === day} onClick={() => { setDay(i); setSlot(null); tone("sine", 600, 0, 0.05, 0.03); }}>
                <small>{dt.toLocaleDateString("es-MX", { weekday: "short" }).replace(".", "")}</small><b>{dt.getDate()}</b>
              </button>
            );
          })}
        </div>
        <div className="agSl" role="group" aria-label={L.time}>
          {d === null ? <p style={{ gridColumn: "1/-1", margin: "6px 0", fontSize: 12, color: "var(--mute)", textAlign: "center" }}>{L.pickDay}</p>
            : slots.map((s) => <button key={s} type="button" disabled={isTaken(d, s, service)} aria-pressed={s === slot} onClick={() => { setSlot(s); tone("sine", 800, 0, 0.05, 0.03); }}>{s}</button>)}
        </div>
        <div className="agOk" aria-live="polite" aria-hidden={!done}>
          {done && d && slot && <>
            <div className="cal"><i>{d.toLocaleDateString("es-MX", { month: "short" }).replace(".", "")}</i><b>{d.getDate()}</b></div>
            <strong>{d.toLocaleDateString("es-MX", { weekday: "long" })} · {slot}</strong>
            <span>{service.name} · {service.minutes} min · {format(service.price)}</span><span>{L.reminder}</span>
          </>}
        </div>
      </div>
      <div className="cgInfo"><button type="button" className="cgGo" disabled={!done && !(day !== null && slot)} onClick={confirm}>{done ? L.change : slot ? L.book(service.name, slot) : L.pick}</button></div>
    </div>
  );
}
