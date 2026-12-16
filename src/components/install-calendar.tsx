"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";

export type DaySlot = {
  date: string;
  closed: boolean;
  slots: { window: string; full: boolean }[];
};

export function available(day: DaySlot) {
  return !day.closed && day.slots.some((slot) => !slot.full);
}

function label(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

export function CalendarPreview({ days }: { days: DaySlot[] }) {
  const [date, setDate] = useState(days.find(available)?.date);
  const [time, setTime] = useState<string>();
  const params = new URLSearchParams();
  if (date) params.set("date", date);
  if (time) params.set("time", time);
  return (
    <div className="min-w-0 rounded-3xl bg-white p-4 text-ink shadow-xl sm:p-6">
      <InstallCalendar days={days} date={date} time={time} onChange={(day, slot) => {
        setDate(day);
        setTime(slot);
      }} />
      <Link href={date ? `/estimate?${params}` : "/estimate"} className="btn-pill btn-pill-blue mt-5 h-12 w-full">
        Get my estimate <ArrowRight size={17} />
      </Link>
    </div>
  );
}

export function InstallCalendar({ days, date, time, onChange }: {
  days: DaySlot[];
  date?: string;
  time?: string;
  onChange: (date: string, time?: string) => void;
}) {
  const open = days.filter(available);
  const months = [...new Set(open.map((day) => day.date.slice(0, 7)))];
  const [month, setMonth] = useState(date?.slice(0, 7) || months[0]);
  if (!open.length) return <p role="status" className="rounded-xl bg-mist p-4 text-sm">No installation times are currently available. Please check back later.</p>;

  const index = months.indexOf(month);
  const first = month + "-01";
  const start = new Date(first + "T12:00:00Z");
  const count = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  const selected = open.find((day) => day.date === date);
  function showMonth(next: string) {
    const day = open.find((item) => item.date.startsWith(next));
    if (!day) return;
    setMonth(next);
    onChange(day.date);
  }
  const navigation = "grid size-10 place-items-center rounded-full border border-line bg-white enabled:hover:bg-tint disabled:opacity-30";
  return (
    <div className="@container text-sm">
      <div className="@[540px]:grid @[540px]:grid-cols-[1fr_10rem] @[540px]:gap-5">
      <div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold sm:text-lg" aria-live="polite">
          <CalendarDays size={20} className="text-blue-deep" />
          {label(first, { month: "long", year: "numeric" })}
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous month" className={navigation} disabled={index <= 0} onClick={() => showMonth(months[index - 1])}><ChevronLeft size={18} /></button>
          <button type="button" aria-label="Next month" className={navigation} disabled={index >= months.length - 1} onClick={() => showMonth(months[index + 1])}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center sm:gap-1.5">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) =>
          <span key={day} className="pb-1 text-xs font-medium text-slate">{day}</span>
        )}
        {Array.from({ length: count }, (_, i) => {
          const iso = month + "-" + String(i + 1).padStart(2, "0");
          const active = date === iso;
          const enabled = open.some((day) => day.date === iso);
          return (
            <button key={iso} type="button" aria-label={label(iso, { dateStyle: "full" })}
              aria-pressed={active} disabled={!enabled}
              style={i === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined}
              onClick={() => { if (!active) onChange(iso); }}
              className={`h-10 rounded-xl font-medium tabular-nums transition-colors disabled:text-slate/45 ${active ? "bg-blue-deep text-white shadow-sm" : "enabled:bg-tint enabled:text-blue-deep enabled:hover:ring-1 enabled:hover:ring-blue"}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-blue" />Available</span>
        <button type="button" className="py-1 font-medium text-blue-deep hover:underline" onClick={() => {
          setMonth(months[0]);
          if (date !== open[0].date) onChange(open[0].date);
        }}>First available · {label(open[0].date, { month: "short", day: "numeric" })}</button>
      </div>
      </div>
      {selected && (
        <div className="mt-3 border-t border-line pt-4 @[540px]:mt-0 @[540px]:border-t-0 @[540px]:border-l @[540px]:pt-2 @[540px]:pl-4">
          <div className="mb-3 flex flex-wrap items-center gap-2 font-semibold">
            <Clock3 size={17} className="text-blue-deep" /> Arrival window
            <span className="ml-auto font-medium text-slate @[540px]:ml-0" aria-live="polite">{label(selected.date, { weekday: "short", month: "short", day: "numeric" })}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 @[540px]:grid-cols-1 @[540px]:gap-3">
            {selected.slots.map((slot) => (
              <button key={slot.window} type="button" disabled={slot.full} aria-pressed={slot.window === time}
                onClick={() => onChange(selected.date, slot.window)}
                className={`flex min-h-11 items-center justify-center gap-1 rounded-xl border text-xs font-medium disabled:bg-mist disabled:text-slate/60 disabled:line-through sm:text-sm ${slot.window === time ? "border-blue-deep bg-blue-deep text-white" : "border-line bg-white enabled:hover:border-blue"}`}>
                {slot.window === time && <Check size={14} />}
                {slot.window.replace("-", " – ")}
              </button>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
