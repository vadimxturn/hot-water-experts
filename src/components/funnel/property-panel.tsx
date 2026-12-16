"use client";

import { useEffect, useState } from "react";
import { MapPin, Pencil } from "lucide-react";
import type { HomeFacts, Lookup, Match } from "@/lib/property";

export type PropertyState = Match & { result?: Lookup; loading?: boolean; zipOnly?: boolean };

const field = "mt-1 h-12 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-base font-normal text-ink focus:border-blue focus:outline-blue";
const label = "min-w-0 text-sm font-medium text-graphite";

export function AddressFields({ value, change, submit }: {
  value: PropertyState;
  change: (update: Partial<PropertyState>) => void;
  submit: () => void;
}) {
  const [choices, setChoices] = useState<Match[]>([]);
  const [editing, setEditing] = useState(false);
  const { street, city, zip, loading, zipOnly } = value;
  useEffect(() => {
    if (!editing || street.length < 5 || zipOnly || loading) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/property", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ street, zip, suggest: true }), signal: controller.signal,
        });
        const data = await res.json();
        if (!controller.signal.aborted) setChoices(data.suggestions || []);
      } catch { /* Manual entry remains available. */ }
    }, 450);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [street, zip, editing, zipOnly, loading]);
  return (
    <fieldset disabled={loading} className="min-w-0 space-y-4" onKeyDown={(event) => {
      if (event.key === "Escape") setEditing(false);
      if (event.key === "Enter" && event.target instanceof HTMLInputElement) { event.preventDefault(); submit(); }
    }}>
      {!zipOnly && (
        <div onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setEditing(false); }}>
          <label htmlFor="street" className={label}>Street address</label>
          <input id="street" className={field} autoComplete="address-line1" placeholder="House number and street" maxLength={90}
            value={street} onChange={(event) => { setChoices([]); setEditing(true); change({street:event.target.value}); }} />
          {editing && choices.length > 0 && (
            <div className="mt-1 max-h-44 divide-y divide-line overflow-auto rounded-xl border border-line bg-white shadow-sm">
              {choices.map((choice, i) => (
                <button type="button" key={i} className="flex w-full items-center gap-2 p-3 text-left text-sm hover:bg-tint"
                  onMouseDown={(event) => event.preventDefault()} onClick={() => { setEditing(false); change(choice); }}>
                  <MapPin size={16} className="shrink-0 text-blue-deep" /> {choice.street}, {choice.city}, CA {choice.zip}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className={zipOnly ? "" : "grid grid-cols-[1fr_6.5rem] gap-3"}>
        {!zipOnly && <label className={label}>City in California
          <input className={field} value={city} autoComplete="address-level2" maxLength={50} onChange={(event) => change({city:event.target.value})} />
        </label>}
        <label className={label}>ZIP code
          <input id="zip" className={field} value={zip} placeholder="95819" autoComplete="postal-code" inputMode="numeric" maxLength={5}
            onChange={(event) => change({zip:event.target.value.replace(/\D/g, "")})} />
        </label>
      </div>
      <p className="text-xs leading-5 text-slate">{zipOnly ? "Answer a few questions about your heater instead." :
        "Address suggestions and permit searches use City of Sacramento public records. When available, RentCast checks property details. For apartments or ADUs, use ZIP only."}</p>
      <button type="button" className="text-sm font-semibold text-blue-deep hover:underline"
        onClick={() => { setEditing(false); change({zipOnly:!zipOnly}); }}>
        {zipOnly ? "Look up my address" : "Continue with ZIP code only"}
      </button>
    </fieldset>
  );
}

export function PropertyReview({ value, edit, update }: {
  value: PropertyState & { result: Lookup };
  edit: () => void;
  update: (changes: Partial<HomeFacts>) => void;
}) {
  const { facts, matched, incomplete, canSave } = value.result;
  const year = new Date().getFullYear();
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-tint p-4 text-sm">
        <div className="flex items-start justify-between gap-2">
          <strong className="break-words">{value.street}, {value.city}, CA {value.zip}</strong>
          <button type="button" onClick={edit} className="flex shrink-0 items-center gap-1 text-blue-deep"><Pencil size={14} /> Edit</button>
        </div>
        <p role="status" className="mt-2 leading-5 text-graphite">
          {facts.permitDate && <>Water heater permit issued {facts.permitDate} · Finaled. Please verify the current equipment. </>}
          {facts.source && <>Home details from RentCast. </>}
          {incomplete ? "Some records were unavailable. Fill in what you know." : !matched ? "No matching record found. Enter what you know or continue manually." : ""}
        </p>
        {!canSave && <p className="mt-2 text-xs text-slate">Demo mode. We won’t save your street address or property report with this request.</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {([["yearBuilt", "Year built", 1600, year], ["squareFeet", "Living area (sq ft)", 1, 99999], ["bedrooms", "Bedrooms", 0, 99], ["bathrooms", "Bathrooms", 0, 99], ["gallons", "Tank size (gal)", 1, 999]] as const).map(([key, title, min, max]) => (
          <label key={key} className={label}>{title}
            <input className={field} type="number" min={min} max={max} step={key === "bathrooms" ? 0.5 : 1} placeholder="Optional"
              value={facts[key] ?? ""} onChange={(e) => update({ [key]: e.target.value === "" ? undefined : Number(e.target.value) })} />
          </label>
        ))}
        <label className={label}>Home type<input className={field} placeholder="Optional" maxLength={60} value={facts.propertyType || ""} onChange={(e) => update({propertyType:e.target.value})} /></label>
        <label className={label}>Current heater
          <select className={field} value={facts.heater || ""} onChange={(e) => update({heater:e.target.value})}>
            <option value="">Choose later</option><option value="gas_tank">Gas tank</option><option value="electric_tank">Electric tank</option><option value="tankless">Tankless</option><option value="heat_pump">Heat pump</option>
          </select>
        </label>
        <label className={label}>Heater location
          <select className={field} value={facts.location || ""} onChange={(e) => update({location:e.target.value})}>
            <option value="">Choose later</option><option value="garage">Garage</option><option value="closet">Closet</option><option value="attic">Attic</option><option value="outside">Outside</option>
          </select>
        </label>
      </div>
      <p className="text-xs leading-5 text-slate">Leave uncertain details blank. A permit date doesn’t establish heater age.</p>
    </div>
  );
}
