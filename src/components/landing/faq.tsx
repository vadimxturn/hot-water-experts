"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const active = open === index;
        const id = `faq-${index}`;
        return (
          <div
            key={item.q}
            className={`rounded-2xl border bg-white transition-shadow duration-200 ${active ? "border-line-strong shadow-[var(--shadow-lift)]" : "border-line shadow-[var(--shadow-card)]"}`}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
              aria-expanded={active}
              aria-controls={id}
              onClick={() => setOpen(active ? -1 : index)}
            >
              <span className="text-base font-semibold tracking-tight">{item.q}</span>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-200 ${active ? "rotate-45 bg-blue text-white" : "bg-mist text-ink"}`}
                aria-hidden
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            {active && (
              <p id={id} className="animate-rise px-5 pb-5 pr-14 text-[15px] leading-7 text-slate sm:px-6 sm:pr-16">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
