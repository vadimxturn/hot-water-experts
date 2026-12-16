"use client";

import { useState } from "react";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => {
        const active = open === index;
        return (
          <div key={item.q}>
            <button
              type="button"
              className="flex w-full items-center justify-between cursor-pointer gap-4 py-5 text-left hover:text-blue-deep"
              aria-expanded={active}
              onClick={() => setOpen(active ? -1 : index)}
            >
              <span className="font-semibold">{item.q}</span>
              <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xl ${active ? "bg-blue-deep text-white" : "bg-tint text-blue-deep"}`} aria-hidden>
                {active ? "−" : "+"}
              </span>
            </button>
            {active && <p className="pr-8 pb-6 text-[15px] leading-7 text-slate">{item.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
