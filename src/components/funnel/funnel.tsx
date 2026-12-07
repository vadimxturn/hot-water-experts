"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, Lock, MapPin, Minus, Plus, ShieldCheck } from "lucide-react";
import { business, photoSlots } from "@/config/business";
import { lookupZip } from "@/config/service-area";
import { Logo } from "@/components/brand";
import { media } from "@/config/media";
import { formatLongDate, money, range, weekdayShort } from "@/lib/format";
import { labelLocation, policyLine, quoteFor, startingRanges } from "@/lib/pricing";
import type { PricePackage, TierKey } from "@/lib/types";
import { bookLeadAction, createLeadAction, updateLeadAction } from "@/server/actions";

interface DaySlot {
  date: string;
  closed: boolean;
  slots: { window: string; full: boolean }[];
}

interface Draft {
  step: number;
  leadId?: string;
  zip: string;
  situation?: string;
  currentType?: string;
  location?: string;
  age?: string;
  nextType?: string;
  people?: string;
  bathrooms: number;
  timing?: string;
  photos: { slot: string; name: string }[];
  tier?: TierKey;
  payMethod?: "install" | "over_time";
  installDate?: string;
  window?: string;
  name: string;
  email: string;
  phone: string;
  smsConsent: boolean;
  depositAck: boolean;
  error?: string;
  busy?: boolean;
}

const empty: Draft = {
  step: 1,
  zip: "",
  bathrooms: 2,
  photos: [],
  name: "",
  email: "",
  phone: "",
  smsConsent: false,
  depositAck: false,
};

export function Funnel({
  priceBook,
  confirmedOnSite,
  deposit,
  earliest,
  days,
}: {
  priceBook: PricePackage[];
  confirmedOnSite: boolean;
  deposit: number;
  earliest: string;
  days: DaySlot[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft>({ ...empty, installDate: earliest, window: "10 AM-12 PM" });
  const [weekIndex, setWeekIndex] = useState(0);
  const patch = (partial: Partial<Draft>) => setDraft((current) => ({ ...current, ...partial, error: undefined }));

  const quote = useMemo(
    () =>
      quoteFor(
        { priceBook, priceConfirmedOnSite: confirmedOnSite },
        {
          currentType: draft.currentType,
          nextType: draft.nextType,
          people: draft.people,
          location: draft.location,
          tier: draft.tier,
        },
      ),
    [priceBook, confirmedOnSite, draft.currentType, draft.nextType, draft.people, draft.location, draft.tier],
  );
  const starts = startingRanges(priceBook);
  const place = draft.zip.length === 5 ? lookupZip(draft.zip) : null;
  const saveOnly = draft.timing === "just_pricing";
  const weeks: DaySlot[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const week = weeks[Math.min(weekIndex, Math.max(0, weeks.length - 1))] || [];

  async function ensureLead() {
    if (draft.leadId) return draft.leadId;
    const lead = await createLeadAction({ zip: draft.zip });
    patch({ leadId: lead.id });
    return lead.id;
  }

  async function sync(extra: Partial<Draft>) {
    const next = { ...draft, ...extra };
    if (!next.leadId) return;
    await updateLeadAction(next.leadId, {
      zip: next.zip,
      situation: next.situation,
      currentType: next.currentType,
      location: next.location,
      age: next.age,
      nextType: next.nextType,
      people: next.people,
      bathrooms: next.bathrooms,
      timing: next.timing,
      photos: next.photos,
      tier: next.tier,
      payMethod: next.payMethod,
      installDate: next.installDate,
      window: next.window,
      step: next.step,
      readout: next.photos.length
        ? { fuel: "Natural gas", size: "50 gal", year: "2014", sample: true }
        : undefined,
    });
  }

  async function go(nextStep: number, extra: Partial<Draft> = {}) {
    patch({ busy: true, ...extra });
    try {
      let leadId = draft.leadId;
      if (draft.step === 1) leadId = await ensureLead();
      const merged = { ...draft, ...extra, leadId, step: nextStep, busy: false };
      setDraft(merged);
      if (leadId) await sync({ ...extra, leadId, step: nextStep });
    } catch (error) {
      patch({ busy: false, error: error instanceof Error ? error.message : "Something went wrong." });
    }
  }

  async function finish() {
    patch({ busy: true });
    try {
      const leadId = draft.leadId || (await ensureLead());
      await bookLeadAction(leadId, {
        name: draft.name.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        smsConsent: draft.smsConsent,
        depositAck: draft.depositAck,
        tier: draft.tier || quote.recommended,
        installDate: saveOnly ? undefined : draft.installDate,
        window: saveOnly ? undefined : draft.window,
        saveOnly,
      });
      router.push(`/thank-you?lead=${leadId}`);
    } catch (error) {
      patch({ busy: false, error: error instanceof Error ? error.message : "Could not save the booking." });
    }
  }

  const phoneOk = draft.phone.replace(/\D/g, "").length >= 10;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email);
  const can = (() => {
    if (draft.busy) return false;
    if (draft.step === 1) return draft.zip.length === 5;
    if (draft.step === 2) return Boolean(draft.situation);
    if (draft.step === 3) return true;
    if (draft.step === 4) return Boolean(draft.location);
    if (draft.step === 5) return Boolean(draft.age);
    if (draft.step === 6) return Boolean(draft.nextType);
    if (draft.step === 7) return Boolean(draft.people);
    if (draft.step === 8) return Boolean(draft.timing);
    if (draft.step === 11) return Boolean(draft.payMethod);
    if (draft.step === 12) return Boolean(draft.installDate && draft.window) || saveOnly;
    if (draft.step === 13) {
      const base = draft.name.trim().length > 1 && phoneOk && emailOk;
      return saveOnly ? base : base && draft.depositAck;
    }
    return true;
  })();

  const buttonLabel = (() => {
    if (draft.step === 1) return "Start my estimate";
    if (draft.step === 9 && draft.photos.length < 5) return `Take photo ${draft.photos.length + 1} of 5`;
    if (draft.step === 10) {
      if (quote.singleRange) return "Continue";
      const tier = draft.tier || quote.recommended;
      return `Continue with ${tier[0].toUpperCase()}${tier.slice(1)}`;
    }
    if (draft.step === 12) return saveOnly ? "Continue" : "Continue to deposit";
    if (draft.step === 13) return saveOnly ? "Save my estimate" : `Pay $${deposit} and book`;
    return "Continue";
  })();

  function onPrimary() {
    if (draft.step === 9 && draft.photos.length < 5) {
      fileRef.current?.click();
      return;
    }
    if (draft.step === 13) {
      void finish();
      return;
    }
    const extra: Partial<Draft> = {};
    if (draft.step === 10 && !draft.tier) extra.tier = quote.recommended;
    const jump = draft.step === 8 && draft.timing === "just_pricing" ? 9 : draft.step + 1;
    void go(draft.step === 12 && saveOnly ? 13 : jump, extra);
  }

  const totalSteps = 13;
  const progress = Math.min(100, Math.round((draft.step / totalSteps) * 100));

  return (
    <div className="funnel-scope flex min-h-dvh flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[600px] items-center justify-between gap-3 px-4">
          {draft.step === 1 ? (
            <Link href="/" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-mist" aria-label="Back to home">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          ) : (
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-mist" aria-label="Back" onClick={() => patch({ step: Math.max(1, draft.step - 1) })}>
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <Logo className="h-6 w-auto" />
          <span className="w-10 text-right text-xs font-medium tabular-nums text-slate">{Math.min(draft.step, totalSteps)}/{totalSteps}</span>
        </div>
        <div className="h-1 w-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Estimate progress">
          <div className="h-full rounded-r-full bg-blue transition-[width] duration-300 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[600px] flex-1 flex-col px-4 pb-6 pt-6 sm:pt-10">
        <div key={draft.step} className="animate-rise flex flex-1 flex-col">
          {draft.step === 1 && (
            <Step title="Where's the install?" body="Instant estimate from photos. A $100 refundable deposit locks your date.">
              <label className="field-label" htmlFor="zip">ZIP code</label>
              <input id="zip" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={draft.zip} onChange={(event) => patch({ zip: event.target.value.replace(/\D/g, "").slice(0, 5) })} placeholder="95819" className="field num h-14 text-lg tracking-wider" />
              <p className="mt-2 text-sm text-slate">Sets your permit office and utility.</p>
              {place && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-tint px-3.5 py-3 text-sm text-graphite">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue" />
                  <span>{place.city}. {place.utility}. {"note" in place ? place.note : "In the placeholder service area."}</span>
                </p>
              )}
              <ul className="mt-6 grid gap-2.5">
                {["Photos, not a home visit", "Clear price ranges", "Pick your install date"].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[15px] text-graphite">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-blue/10">
                      <Check className="h-3 w-3 text-blue" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Step>
          )}
          {draft.step === 2 && (
            <Step title="What's going on?" body="Pick the closest match.">
              <Choices value={draft.situation} onChange={(situation) => patch({ situation })} options={[
                ["no_hot_water", "No hot water", "Need it fixed fast"],
                ["leaking", "Leaking", "Water around the tank"],
                ["getting_old", "Getting old", "Planning ahead"],
                ["upgrading", "Upgrading", "Tankless or heat pump"],
              ]} />
            </Step>
          )}
          {draft.step === 3 && (
            <Step title="What do you have now?" body="Tap the one that looks like yours.">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["gas_tank", "Gas tank", "Most common", media.tank],
                  ["electric_tank", "Electric tank", "No gas line", media.hero],
                  ["tankless", "Tankless", "Wall-mounted", media.tankless],
                  ["heat_pump", "Heat pump", "Fan on top", media.heatPump],
                ].map(([id, title, body, src]) => (
                  <ImageChoice key={id} selected={draft.currentType === id} onClick={() => patch({ currentType: id })} src={src} title={title} body={body} />
                ))}
              </div>
              <button type="button" className="mt-4 self-start text-sm font-medium text-blue hover:underline" onClick={() => patch({ currentType: "unknown" })}>
                Not sure? Skip it. Your photos will tell us.
              </button>
            </Step>
          )}
          {draft.step === 4 && (
            <Step title="Where is it?" body="Location changes venting and access.">
              <Choices value={draft.location} onChange={(location) => patch({ location })} options={[
                ["garage", "Garage", "Most common"],
                ["closet", "Indoor closet", "Hall or utility"],
                ["attic", "Attic", "Above the ceiling"],
                ["outside", "Outside", "Exterior wall or yard"],
              ]} />
            </Step>
          )}
          {draft.step === 5 && (
            <Step title="How old is it?" body="Most tanks last about 8 to 12 years.">
              <Choices value={draft.age} onChange={(age) => patch({ age })} options={[
                ["under_8", "Under 8 years", ""],
                ["8_12", "8 to 12 years", ""],
                ["12+", "12+ years", ""],
                ["unsure", "Not sure", ""],
              ]} />
              <Disclosure label="Where to find the age">
                Look for a sticker on the tank, often near the gas valve or the top. The first four digits of the serial number are often the year and month.
              </Disclosure>
            </Step>
          )}
          {draft.step === 6 && (
            <Step title="What do you want next?" body="Estimated starting ranges. Your photos tighten them.">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["same", "Same type", `${money(starts.same.low)} to ${money(starts.same.high)} est.`, media.tank],
                  ["tankless", "Tankless", `From ${money(starts.tanklessFrom)} est.`, media.tankless],
                  ["heat_pump", "Heat pump", `From ${money(starts.heatPumpFrom)} est.`, media.heatPump],
                  ["help", "Help me choose", "We'll recommend one", media.tech],
                ].map(([id, title, body, src]) => (
                  <ImageChoice key={id} selected={draft.nextType === id} onClick={() => patch({ nextType: id })} src={src} title={title} body={body} />
                ))}
              </div>
            </Step>
          )}
          {draft.step === 7 && (
            <Step title="How many people live there?" body="Sets the right tank size.">
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  ["1-2", "1-2"],
                  ["3-4", "3-4"],
                  ["5+", "5+"],
                  ["unsure", "Not sure"],
                ].map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={draft.people === id} onClick={() => patch({ people: id })} className="option px-1 py-5 text-center text-[15px] font-semibold">
                    {label}
                  </button>
                ))}
              </div>
              <div className="card mt-4 flex items-center justify-between px-4 py-3.5">
                <div>
                  <p className="text-[15px] font-semibold">Bathrooms</p>
                  <p className="text-sm text-slate">Optional</p>
                </div>
                <div className="flex items-center gap-4">
                  <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-line-strong hover:bg-mist" onClick={() => patch({ bathrooms: Math.max(1, draft.bathrooms - 1) })} aria-label="Fewer bathrooms"><Minus className="h-4 w-4" /></button>
                  <span className="num w-5 text-center text-lg">{draft.bathrooms}</span>
                  <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-line-strong hover:bg-mist" onClick={() => patch({ bathrooms: Math.min(6, draft.bathrooms + 1) })} aria-label="More bathrooms"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </Step>
          )}
          {draft.step === 8 && (
            <Step title="When do you need it?">
              <Choices value={draft.timing} onChange={(timing) => patch({ timing })} options={[
                ["asap", "As soon as possible", "We'll show the earliest open date"],
                ["this_week", "This week", "Pick a day that works"],
                ["just_pricing", "Just pricing for now", "No date needed yet"],
              ]} />
            </Step>
          )}
          {draft.step === 9 && (
            <Step title="Snap 5 quick photos." body="We read the data plate and setup for you.">
              <div className="mb-4 flex items-center justify-between text-sm">
                <span className="font-medium">{draft.photos.length} of 5 done</span>
                <span className="h-1.5 w-32 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${(Math.min(draft.photos.length, 5) / 5) * 100}%` }} />
                </span>
              </div>
              <ul className="card divide-y divide-line overflow-hidden">
                {photoSlots.map((slot, index) => {
                  const done = draft.photos.some((photo) => photo.slot === slot.id);
                  const current = !done && index === draft.photos.length;
                  return (
                    <li key={slot.id} className={`flex items-center gap-3 px-4 py-3.5 text-[15px] ${current ? "bg-tint/60" : ""}`}>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${done ? "bg-success text-white" : current ? "bg-blue text-white" : "bg-mist text-slate"}`}>
                        {done ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                      </span>
                      <span className={done ? "text-slate line-through decoration-line-strong" : "font-medium"}>{slot.label}</span>
                      {current && <Camera className="ml-auto h-4 w-4 text-blue" />}
                    </li>
                  );
                })}
              </ul>
              {draft.photos.length > 0 && (
                <p className="mt-3 rounded-xl bg-white px-4 py-3 text-sm shadow-[var(--shadow-card)]">
                  <span className="text-slate">Sample readout (photo reading is not connected):</span> <span className="font-semibold">Natural gas, 50 gal, 2014</span>
                </p>
              )}
              <p className="mt-3 text-sm text-slate">Heat pump or tankless? We will ask for 2 more photos on the job.</p>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const slot = photoSlots[draft.photos.length]?.id || "extra";
                patch({ photos: [...draft.photos, { slot, name: file.name }] });
                event.target.value = "";
              }} />
            </Step>
          )}
          {draft.step === 10 && (
            <Step title="Your estimate" body={`${quote.headline} · ${labelLocation(draft.location)}, ${quote.context}`}>
              <div className="space-y-3">
                {quote.singleRange ? (
                  <div className="option option-on w-full px-5 py-4 text-left">
                    <span className="block text-[15px] font-semibold">{quote.packageLabel}</span>
                    <span className="num mt-1 block text-2xl">{range(quote.singleRange.low, quote.singleRange.high)}</span>
                    <span className="text-sm text-slate">estimated</span>
                  </div>
                ) : (
                  quote.tiers.map((tier) => {
                    const selected = (draft.tier || quote.recommended) === tier.tier;
                    return (
                      <button key={tier.tier} type="button" aria-pressed={selected} onClick={() => patch({ tier: tier.tier })} className="option relative w-full px-5 py-4 text-left">
                        {quote.recommended === tier.tier && (
                          <span className="absolute -top-2.5 right-4 rounded-full bg-blue px-2 py-0.5 text-[11px] font-semibold text-white">Recommended</span>
                        )}
                        <span className="flex items-center gap-3">
                          <Radio on={selected} />
                          <span className="flex-1">
                            <span className="block text-[15px] font-semibold">{tier.label}</span>
                            <span className="block text-sm text-slate">{tier.blurb}</span>
                          </span>
                          <span className="num text-right text-[15px] font-medium">{range(tier.low, tier.high)}</span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
              <div className="mt-4 space-y-2">
                <Disclosure label="What is in every level">{quote.included.join(", ")}.</Disclosure>
                <Disclosure label="Why it is a range">{quote.notes.join(" ")}</Disclosure>
              </div>
              <p className="mt-4 text-xs text-muted">{policyLine(confirmedOnSite)}</p>
            </Step>
          )}
          {draft.step === 11 && (
            <Step title="How do you want to pay?">
              <Choices value={draft.payMethod} onChange={(payMethod) => patch({ payMethod: payMethod as Draft["payMethod"] })} options={[
                ["install", "Pay at install", "Card or bank payment when the job is done"],
                ["over_time", "Pay over time", "See plans after a quick check. Subject to approval."],
              ]} />
              <Disclosure label="How pay over time works">
                Plans are shown after a quick check, subject to approval. No rates are shown before then. Partner: {business.financingPartner}
              </Disclosure>
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-tint px-4 py-3 text-sm font-medium text-blue-deep">
                <ShieldCheck className="h-4 w-4" />
                Either way, only the ${deposit} deposit is due today.
              </p>
            </Step>
          )}
          {draft.step === 12 && (
            <Step title="Pick your install date." body={saveOnly ? "You asked for pricing only. You can still pick a date, or continue and save the estimate." : undefined}>
              <div className="card p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-mist disabled:opacity-30" aria-label="Previous week" disabled={weekIndex === 0} onClick={() => setWeekIndex((value) => Math.max(0, value - 1))}>
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-[15px] font-semibold">{week[0] ? `Week of ${formatLongDate(week[0].date).replace(/^[^,]+, /, "")}` : ""}</span>
                  <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-mist disabled:opacity-30" aria-label="Next week" disabled={weekIndex >= weeks.length - 1} onClick={() => setWeekIndex((value) => Math.min(weeks.length - 1, value + 1))}>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
                  {week.map((day) => {
                    const off = day.closed || day.slots.every((slot) => slot.full);
                    const on = draft.installDate === day.date;
                    return (
                      <button key={day.date} type="button" disabled={off} onClick={() => patch({ installDate: day.date })} className={`rounded-xl py-2.5 transition-colors ${on ? "bg-blue text-white shadow-[0_6px_16px_-6px_rgba(47,111,235,0.6)]" : off ? "text-muted/60" : "bg-mist hover:bg-tint"}`}>
                        <span className={`block text-[11px] font-medium ${on ? "text-white/80" : "text-muted"}`}>{weekdayShort(day.date).slice(0, 1)}</span>
                        <span className={`num text-[15px] ${off ? "line-through" : ""}`}>{day.date.slice(-2)}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-5 text-sm font-medium text-slate">Arrival window{draft.installDate ? ` · ${formatLongDate(draft.installDate)}` : ""}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(week.find((day) => day.date === draft.installDate)?.slots || week[0]?.slots || []).map((slot) => (
                    <button key={slot.window} type="button" disabled={slot.full} aria-pressed={draft.window === slot.window} onClick={() => patch({ window: slot.window })} className={`option px-3 py-3 text-sm font-medium ${slot.full ? "opacity-40" : ""}`}>
                      {slot.window}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-sm text-slate">Most swaps take about 3 hours on site. Booking starts {deposit === 100 ? "1 week out" : "after the lead time"}. Earliest {formatLongDate(earliest)}.</p>
            </Step>
          )}
          {draft.step === 13 && (
            <Step title={saveOnly ? "Save your estimate" : `Hold ${draft.installDate ? formatLongDate(draft.installDate) : "your date"} with $${deposit}.`} body={saveOnly ? "We will not text you unless you agree below." : "Credited at install. Refundable with 24+ hours' notice."}>
              <div className="card mb-5 flex items-center justify-between gap-3 px-4 py-3.5 text-sm">
                <span>
                  <span className="block font-semibold">{quote.headline}</span>
                  <span className="text-slate">{draft.installDate ? formatLongDate(draft.installDate) : "No date yet"} {draft.window || ""}</span>
                </span>
                {!saveOnly && <span className="shrink-0 rounded-lg bg-tint px-2.5 py-1 font-semibold text-blue-deep">${deposit} today</span>}
              </div>
              <div className="grid gap-3">
                <div>
                  <label className="field-label" htmlFor="name">Full name</label>
                  <input id="name" autoComplete="name" value={draft.name} onChange={(event) => patch({ name: event.target.value })} placeholder="Jane Smith" className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="email">Email</label>
                  <input id="email" type="email" autoComplete="email" inputMode="email" value={draft.email} onChange={(event) => patch({ email: event.target.value })} placeholder="you@email.com" className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="phone">Mobile phone</label>
                  <input id="phone" type="tel" autoComplete="tel" inputMode="tel" value={draft.phone} onChange={(event) => patch({ phone: event.target.value })} placeholder="(916) 555-0100" className="field" />
                </div>
                {!saveOnly && (
                  <div className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong bg-white px-4 py-3 text-sm text-slate">
                    <Lock className="h-4 w-4 shrink-0" />
                    Card · Demo mode. No card is charged unless Stripe keys are set. A real card field is added with those keys.
                  </div>
                )}
              </div>
              <div className="mt-5 space-y-3">
                {!saveOnly && (
                  <label className="flex items-start gap-3 text-[13px] leading-5 text-graphite">
                    <input type="checkbox" checked={draft.depositAck} onChange={(event) => patch({ depositAck: event.target.checked })} className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{business.depositAckText}</span>
                  </label>
                )}
                <label className="flex items-start gap-3 text-[13px] leading-5 text-graphite">
                  <input type="checkbox" checked={draft.smsConsent} onChange={(event) => patch({ smsConsent: event.target.checked })} className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {business.smsConsentText}{" "}
                    <Link href="/privacy" className="underline">Privacy</Link> and <Link href="/terms" className="underline">Terms</Link>.
                  </span>
                </label>
              </div>
            </Step>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-[600px] px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          {draft.error && <p className="mb-2 text-center text-sm text-danger">{draft.error}</p>}
          <button type="button" disabled={!can} onClick={onPrimary} className="btn-pill btn-pill-blue h-[52px] w-full text-base">
            {draft.busy ? "Saving..." : buttonLabel}
            {!draft.busy && draft.step === 9 && draft.photos.length < 5 ? <Camera className="h-4 w-4" /> : null}
            {!draft.busy && draft.step === 13 && !saveOnly ? <Lock className="h-4 w-4" /> : null}
            {!draft.busy && draft.step !== 9 && draft.step !== 13 ? <ArrowRight className="h-4 w-4" /> : null}
          </button>
          {draft.step === 9 && (
            <button type="button" className="mt-2 w-full py-1 text-center text-sm font-medium text-slate hover:text-ink" onClick={() => void go(10, draft.tier ? {} : { tier: quote.recommended })}>
              {draft.photos.length ? "Continue" : "Continue without photos"}
            </button>
          )}
          {draft.step === 13 && <p className="mt-2 text-center text-xs text-muted">Secure card payment</p>}
        </div>
      </div>
    </div>
  );
}

function Step({ title, body, children }: { title: string; body?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <h1 className="text-[28px] leading-[1.15] sm:text-[34px]">{title}</h1>
      {body && <p className="mt-2 text-[15px] leading-6 text-slate">{body}</p>}
      <div className="mt-6 flex flex-col">{children}</div>
    </div>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? "border-blue bg-blue" : "border-line-strong bg-white"}`}>
      {on && <span className="h-2 w-2 rounded-full bg-white" />}
    </span>
  );
}

function Disclosure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group mt-3 rounded-xl bg-white px-4 py-3 text-sm shadow-[var(--shadow-card)]">
      <summary className="flex list-none items-center justify-between font-medium text-ink [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 text-slate transition-transform group-open:rotate-180" />
      </summary>
      <p className="pt-2 leading-6 text-slate">{children}</p>
    </details>
  );
}

function ImageChoice({ selected, onClick, src, title, body }: { selected: boolean; onClick: () => void; src: string; title: string; body: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className="option group relative overflow-hidden text-left">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
      <span className="absolute right-2.5 top-2.5">
        <Radio on={selected} />
      </span>
      <span className="block px-3.5 py-3">
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="block text-[13px] text-slate">{body}</span>
      </span>
    </button>
  );
}

function Choices({
  options,
  value,
  onChange,
}: {
  options: string[][];
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {options.map(([id, title, body]) => {
        const selected = value === id;
        return (
          <button key={id} type="button" aria-pressed={selected} onClick={() => onChange(id)} className="option flex items-center gap-4 px-4 py-4 text-left">
            <Radio on={selected} />
            <span className="flex-1">
              <span className="block text-base font-semibold leading-5">{title}</span>
              {body && <span className="mt-0.5 block text-sm leading-5 text-slate">{body}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
