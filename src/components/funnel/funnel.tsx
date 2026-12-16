"use client";

import { ArrowLeft, ArrowRight, CalendarDays, Check, CreditCard } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { heaterIssues } from "@/lib/heater-issues";
import { business, photoSlots } from "@/config/business";
import { AddressFields, PropertyReview, type PropertyState } from "./property-panel";
import type { HomeFacts, Lookup } from "@/lib/property";
import { Logo } from "@/components/brand";
import { heaterImages, media } from "@/config/media";
import { formatLongDate, money, range } from "@/lib/format";
import { labelLocation, policyLine, quoteFor, startingRanges } from "@/lib/pricing";
import type { PricePackage, TierKey } from "@/lib/types";
import { bookLeadAction, createLeadAction, updateLeadAction } from "@/server/actions";

import { InstallCalendar, available, type DaySlot } from "@/components/install-calendar";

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

const stages = [
  { start: 1, label: "Install location" },
  { start: 2, label: "Your water heater" },
  { start: 6, label: "Replacement needs" },
  { start: 9, label: "Photos & estimate" },
  { start: 11, label: "Scheduling & details" },
];

function EstimateProgress({ step }: { step: number }) {
  return (
    <aside className="hidden bg-[#0b203c] text-white lg:flex lg:flex-col">
      <div className="relative min-h-60 flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.tech} alt="" className="absolute inset-0 h-full w-full object-cover object-[center_36%]" />
        <div className="absolute inset-0 bg-linear-to-t from-[#0b203c] via-transparent to-transparent" />
      </div>
      <div className="px-10 pt-3 pb-10">
        <h2 className="text-[26px]">Your instant estimate</h2>
        <ol className="mt-6 space-y-4">
          {stages.map(({ start, label }, index) => {
            const done = step >= (stages[index + 1]?.start ?? Infinity);
            const current = !done && step >= start;
            return (
              <li key={start} aria-current={current ? "step" : undefined}
                className={`flex items-center gap-3 text-[15px] ${current ? "font-semibold" : "text-blue-100/80"}`}>
                <span className={`grid size-7 place-items-center rounded-full text-sm ${current ? "bg-blue text-white" : "border border-white/30"}`}>
                  {done ? <Check size={16} aria-label="Complete" /> : index + 1}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}

export function Funnel({
  priceBook,
  confirmedOnSite,
  deposit,
  initialDate,
  initialTime,
  initialIssue,
  days,
}: {
  priceBook: PricePackage[];
  confirmedOnSite: boolean;
  deposit: number;
  initialDate?: string;
  initialTime?: string;
  initialIssue?: string;
  days: DaySlot[];
}) {
  const router = useRouter();
  const [selectedIssue, setSelectedIssue] = useState(() => heaterIssues.find(({ id }) => initialIssue === id));
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft>(() => {
    const requested = days.find((day) => day.date === initialDate && available(day));
    const first = requested ?? days.find(available);
    return {
      ...empty,
      situation: selectedIssue?.id,
      installDate: first?.date,
      window: requested?.slots.find((slot) => !slot.full && slot.window === initialTime)?.window,
    };
  });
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
  const selectedPrice = quote.singleRange ?? quote.tiers.find(
    (item) => item.tier === (draft.tier || quote.recommended),
  );
  const currentImage = heaterImages[draft.currentType || ""] || media.tech;
  const sameTypeQuote = draft.step === 6
    ? quoteFor({ priceBook, priceConfirmedOnSite: confirmedOnSite }, { currentType: draft.currentType, nextType: "same", location: draft.location })
    : undefined;
  const sameLow = sameTypeQuote?.singleRange?.low ?? sameTypeQuote?.tiers[0]?.low;
  const starts = startingRanges(priceBook);
  const [home, setHome] = useState<PropertyState>({ street: "", city: "Sacramento", zip: "", zipOnly: Boolean(selectedIssue) });
  const facts = home.result?.facts;
  const steps = Array.from({length: 13}, (_, index) => index + 1)
    .filter((step) => !(step === 2 && selectedIssue) && !(step === 3 && facts?.heater) && !(step === 4 && facts?.location));
  const position = steps.indexOf(draft.step);

  function changeAddress(changes: Partial<PropertyState>) {
    setHome({ ...home, ...changes, result: undefined });
    patch({ zip: changes.zip ?? home.zip, currentType: undefined, location: undefined, age: undefined,
      bathrooms: 2, tier: undefined, nextType: undefined, photos: [] });
  }

  async function lookup() {
    setHome({ ...home, loading: true });
    let result: Lookup = { facts: {}, incomplete: true, matched: false, canSave: false };
    try {
      const response = await fetch("/api/property", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ street: home.street.trim(), city: home.city.trim(), zip: home.zip }),
        signal: AbortSignal.timeout(9000),
      });
      if (response.ok) result = await response.json();
    } catch { /* Fall back to manual review. */ }
    setHome({ ...home, result, loading: false });
  }

  function updateFacts(changes: Partial<HomeFacts>) {
    if (home.result) setHome({ ...home, result: { ...home.result, facts: { ...facts, ...changes } } });
  }
  const saveOnly = draft.timing === "just_pricing";
  const validSlot = days.some((day) => day.date === draft.installDate && !day.closed &&
    day.slots.some((slot) => !slot.full && slot.window === draft.window));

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
      address: home.result?.canSave ? home.street.trim() + ", " + home.city.trim() + ", CA " + home.zip : "",
      homeFacts: home.result?.canSave ? facts : undefined,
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
      readout: undefined,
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
    if (draft.step === 1) {
      if (home.loading || draft.zip.length !== 5) return false;
      if (home.zipOnly) return true;
      if (facts) return true;
      return /^9/.test(home.zip) && /^\d+\s+\S+/.test(home.street.trim()) && home.city.trim().length > 1;
    }
    if (draft.step === 2) return Boolean(draft.situation);
    if (draft.step === 3) return true;
    if (draft.step === 4) return Boolean(draft.location);
    if (draft.step === 5) return Boolean(draft.age);
    if (draft.step === 6) return Boolean(draft.nextType);
    if (draft.step === 7) return Boolean(draft.people);
    if (draft.step === 8) return Boolean(draft.timing);
    if (draft.step === 11) return Boolean(draft.payMethod);
    if (draft.step === 12) return validSlot || saveOnly;
    if (draft.step === 13) {
      const base = draft.name.trim().length > 1 && phoneOk && emailOk;
      return saveOnly ? base : base && draft.depositAck;
    }
    return true;
  })();

  const buttonLabel = (() => {
    if (draft.step === 1) return home.loading ? "Checking records…" : home.zipOnly ? "Start my estimate" : facts ? "Confirm and continue" : "Look up my home";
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
    if (!can) return;
    if (draft.step === 1) window.scrollTo(0, 0);
    if (draft.step === 1 && !home.zipOnly) {
      if (!facts) { void lookup(); return; }
      const invalid = document.querySelector<HTMLInputElement>("#home-review input:invalid");
      if (invalid) { invalid.reportValidity(); return; }
      void go(steps[1], { currentType: facts.heater || undefined, location: facts.location || undefined,
        bathrooms: facts.bathrooms ? Math.max(1, Math.min(6, Math.round(facts.bathrooms))) : draft.bathrooms });
      return;
    }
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
    void go(steps[position + 1], extra);
  }

  return (
    <div className="min-h-dvh bg-[#f4f7fb] text-ink md:grid md:items-center md:p-8">
      <div className="mx-auto w-full max-w-[430px] md:max-w-2xl md:overflow-hidden md:rounded-3xl md:bg-white md:shadow-xl md:shadow-slate/10 md:ring-1 md:ring-line lg:grid lg:min-h-[620px] lg:max-w-[1120px] lg:grid-cols-[36%_1fr]">
        <EstimateProgress step={draft.step} />
        <div className="flex min-h-dvh min-w-0 flex-col bg-[#f8faff] md:min-h-0 md:bg-white md:px-10 md:py-9 xl:px-16">
          <header className="flex h-16 shrink-0 items-center justify-between px-3 md:h-10 md:px-0">
            {draft.step === 1 ? (
              <Link href="/" className="site-control" aria-label="Back to home">
                <ArrowLeft size={18} />
              </Link>
            ) : (
              <button type="button" className="site-control" aria-label="Back" onClick={() => patch({ step: steps[position - 1] ?? 1 })}>
                <ArrowLeft size={18} />
              </button>
            )}
            <Logo className="h-6 w-auto md:h-9" />
            <span className="w-12 text-right text-xs text-slate md:w-auto md:text-sm"><span className="hidden md:inline">Step </span>{position + 1} / {steps.length}</span>
          </header>

          <div className="mx-4 mb-4 h-1 shrink-0 overflow-hidden rounded-full bg-line md:mx-0 md:mt-5 md:mb-0">
            <div className="h-full rounded-full bg-blue transition-all" style={{ width: `${(position + 1) / steps.length * 100}%` }} />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-4 md:justify-center md:px-0 md:pt-9 md:pb-7">
            {draft.step === 1 && (
              <Step title={home.result ? "Check your home details" : home.zipOnly ? "What’s your ZIP code?" : "Where’s the installation?"}
                body={home.result ? "Correct any details before we use them for your estimate." : home.zipOnly ? undefined : "Check for past water heater permits and available home details."}>
                {selectedIssue && (
                  <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-tint px-4 py-3 text-sm">
                    <span><span className="block text-xs text-slate">Your concern</span><strong>{selectedIssue.title}</strong></span>
                    <button type="button" className="cursor-pointer py-2 font-medium text-blue-deep hover:underline" onClick={() => {
                      setSelectedIssue(undefined);
                      patch({ situation: undefined });
                    }}>Change</button>
                  </div>
                )}
                {home.result ? (
                  <div id="home-review"><PropertyReview value={{ ...home, result: home.result }} edit={() => changeAddress({})} update={updateFacts} /></div>
                ) : (
                  <AddressFields value={home} change={changeAddress} submit={onPrimary} />
                )}
              </Step>
            )}
            {draft.step === 2 && (
              <Step title="What's going on?" body="Pick the closest match.">
                <Choices value={draft.situation} onChange={(situation) => patch({ situation })} options={[
                  ...heaterIssues.map(({ id, title }) => [id, title, ""]),
                  ["getting_old", "Getting old", "Planning ahead"],
                  ["upgrading", "Upgrading", "Tankless or heat pump"],
                ]} />
              </Step>
            )}
            {draft.step === 3 && (
              <Step title="What do you have now?">
                <div className="grid grid-cols-2 gap-2 md:gap-4 md:[&_img]:h-28 md:[&_button>span]:p-3">
                  {[
                    ["gas_tank", "Gas tank", "Most common", heaterImages.gas_tank],
                    ["electric_tank", "Electric tank", "No gas line", heaterImages.electric_tank],
                    ["tankless", "Tankless", "Wall-mounted", heaterImages.tankless],
                    ["heat_pump", "Heat pump", "Fan on top", heaterImages.heat_pump],
                  ].map(([id, title, body, src]) => (
                    <button key={id} type="button" onClick={() => patch({ currentType: id })} className={`overflow-hidden rounded-2xl border bg-white text-left ${draft.currentType === id ? "border-blue ring-2 ring-blue" : "border-line"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-[clamp(7rem,19svh,10rem)] w-full bg-[#f2f6fd] object-contain p-2" />
                      <span className="block px-2 py-1.5">
                        <span className="block text-sm font-medium">{title}</span>
                        <span className="block text-[11px] md:text-[13px] text-slate">{body}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" className="mt-2 text-left text-xs text-blue" onClick={() => patch({ currentType: "unknown" })}>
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
                <details className="mt-2 text-xs text-slate">
                  <summary className="cursor-pointer text-blue">Where to find the age</summary>
                  <p className="pt-1">Look for a sticker on the tank, often near the gas valve or the top. The first four digits of the serial number are often the year and month.</p>
                </details>
              </Step>
            )}
            {draft.step === 6 && (
              <Step title="What do you want next?" body="Estimated starting ranges. Your photos tighten them.">
                <div className="grid grid-cols-2 gap-2 md:gap-4 md:[&_img]:h-28 md:[&_button>span]:p-3">
                  {[
                    ["same", "Same type", sameLow != null ? `From ${money(sameLow)} est.` : "Estimate from photos", currentImage],
                    ["tankless", "Tankless", `From ${money(starts.tanklessFrom)} est.`, heaterImages.tankless],
                    ["heat_pump", "Heat pump", `From ${money(starts.heatPumpFrom)} est.`, heaterImages.heat_pump],
                    ["help", "Help me choose", "We'll recommend one", media.tech],
                  ].map(([id, title, body, src]) => (
                    <button key={id} type="button" onClick={() => patch({ nextType: id })} className={`overflow-hidden rounded-2xl border bg-white text-left ${draft.nextType === id ? "border-blue bg-tint" : "border-line"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className={`h-[clamp(7rem,19svh,10rem)] w-full ${src === media.tech ? "object-cover" : "bg-[#f2f6fd] object-contain p-2"}`} />
                      <span className="block px-2 py-1.5">
                        <span className="block text-sm font-medium">{title}</span>
                        <span className="block text-[11px] md:text-[13px] text-slate">{body}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </Step>
            )}
            {draft.step === 7 && (
              <Step title="How many people live there?" body="Sets the right tank size.">
                <div className="grid grid-cols-4 gap-2">
                  {[
                    ["1-2", "1-2"],
                    ["3-4", "3-4"],
                    ["5+", "5+"],
                    ["unsure", "Not sure"],
                  ].map(([id, label]) => (
                    <button key={id} type="button" onClick={() => patch({ people: id })} className={`rounded-2xl border px-1 py-3 text-center text-sm ${draft.people === id ? "border-blue bg-tint" : "border-line bg-white"}`}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-2xl border border-line bg-white px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">Bathrooms</p>
                    <p className="text-xs text-slate">Optional</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="button" className="site-control" onClick={() => patch({ bathrooms: Math.max(1, draft.bathrooms - 1) })} aria-label="Fewer bathrooms">-</button>
                    <span className="num w-4 text-center">{draft.bathrooms}</span>
                    <button type="button" className="site-control" onClick={() => patch({ bathrooms: Math.min(6, draft.bathrooms + 1) })} aria-label="More bathrooms">+</button>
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
                <ul className="space-y-1.5">
                  {photoSlots.map((slot, index) => {
                    const done = draft.photos.some((photo) => photo.slot === slot.id);
                    return (
                      <li key={slot.id} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm">
                        <span>{slot.label}</span>
                        <span className="text-xs text-slate">{done ? "Done" : index + 1}</span>
                      </li>
                    );
                  })}
                </ul>
                {draft.photos.length > 0 && (
                  <p className="mt-2 rounded-xl bg-white px-3 py-2 text-xs">
                    Photo selected. Automatic equipment identification is unavailable.
                  </p>
                )}
                <p className="mt-2 text-[11px] md:text-[13px] text-slate">Heat pump or tankless? We will ask for 2 more photos on the job.</p>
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
              <Step title="Your estimate" body="Pick a level.">
                <p className="text-sm font-medium">{quote.headline}</p>
                <p className="text-xs text-slate">{labelLocation(draft.location)}, {quote.context}</p>
                <div className="mt-2 space-y-1.5">
                  {quote.singleRange ? (
                    <button type="button" className="w-full rounded-2xl border border-blue bg-tint px-3 py-2 text-left">
                      <span className="block text-sm font-medium">{quote.packageLabel}</span>
                      <span className="num text-sm">{range(quote.singleRange.low, quote.singleRange.high)} estimated</span>
                    </button>
                  ) : (
                    quote.tiers.map((tier) => (
                      <button key={tier.tier} type="button" onClick={() => patch({ tier: tier.tier })} className={`w-full rounded-2xl border px-3 py-2 text-left ${ (draft.tier || quote.recommended) === tier.tier ? "border-blue bg-tint" : "border-line bg-white"}`}>
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-medium">{tier.label}</span>
                          <span className="num text-sm">{range(tier.low, tier.high)}</span>
                        </span>
                        <span className="block text-[11px] md:text-[13px] text-slate">{tier.blurb} · estimated</span>
                      </button>
                    ))
                  )}
                </div>
                <details className="mt-1 text-xs text-slate">
                  <summary className="cursor-pointer">What is in every level</summary>
                  <p className="pt-1">{quote.included.join(", ")}.</p>
                </details>
                <details className="text-xs text-slate">
                  <summary className="cursor-pointer">Why it is a range</summary>
                  <p className="pt-1">{quote.notes.join(" ")}</p>
                </details>
                <p className="text-[11px] md:text-[13px] text-slate">{policyLine(confirmedOnSite)}</p>
              </Step>
            )}
            {draft.step === 11 && (
              <Step title="How do you want to pay?">
                <PaymentOptions
                  price={selectedPrice}
                  deposit={deposit}
                  value={draft.payMethod}
                  onChange={(payMethod) => patch({ payMethod })}
                />
              </Step>
            )}
            {draft.step === 12 && (
              <Step title="Pick your install date" body={saveOnly ? "Preview available times, then save your estimate without booking." : "Choose a day and an arrival window. Most installations take about 3 hours."}>
                <InstallCalendar days={days} date={draft.installDate} time={draft.window}
                  onChange={(installDate, window) => patch({ installDate, window })} />
              </Step>
            )}
            {draft.step === 13 && (
              <Step title={saveOnly ? "Save your estimate" : `Hold ${draft.installDate ? formatLongDate(draft.installDate) : "your date"} with $${deposit}.`} body={saveOnly ? "We will not text you unless you agree below." : "Credited at install. Refundable with 24+ hours' notice."}>
                <div className="grid gap-1.5 md:grid-cols-2 md:gap-3 md:[&>input]:min-w-0 md:[&>input]:h-12 md:[&>input:first-child]:col-span-2 md:[&>div]:col-span-2">
                  <input aria-label="Full name" value={draft.name} onChange={(event) => patch({ name: event.target.value })} placeholder="Full name" className="h-10 rounded-xl border border-line bg-white px-3 text-sm" />
                  <input aria-label="Email" value={draft.email} onChange={(event) => patch({ email: event.target.value })} placeholder="Email" className="h-10 rounded-xl border border-line bg-white px-3 text-sm" />
                  <input aria-label="Mobile phone" value={draft.phone} onChange={(event) => patch({ phone: event.target.value })} placeholder="Mobile phone" className="h-10 rounded-xl border border-line bg-white px-3 text-sm" />
                  {!saveOnly && (
                    <div className="rounded-xl border border-dashed border-line bg-white px-3 py-2 text-xs text-slate">
                      Card · Demo mode. No card is charged unless Stripe keys are set. A real card field is added with those keys.
                    </div>
                  )}
                </div>
                {!saveOnly && (
                  <label className="mt-2 flex items-start gap-2 text-[11px] md:text-[13px] leading-4">
                    <input type="checkbox" checked={draft.depositAck} onChange={(event) => patch({ depositAck: event.target.checked })} className="mt-0.5" />
                    <span>{business.depositAckText}</span>
                  </label>
                )}
                <label className="mt-1 flex items-start gap-2 text-[11px] md:text-[13px] leading-4">
                  <input type="checkbox" checked={draft.smsConsent} onChange={(event) => patch({ smsConsent: event.target.checked })} className="mt-0.5" />
                  <span>
                    {business.smsConsentText}{" "}
                    <Link href="/privacy" className="underline">Privacy</Link> and <Link href="/terms" className="underline">Terms</Link>.
                  </span>
                </label>
                <p className="mt-1 text-[11px] md:text-[13px] text-slate">
                  {quote.headline}. {saveOnly ? "No date reserved" : formatLongDate(draft.installDate)} {saveOnly ? "" : draft.window}.
                </p>
              </Step>
            )}
          </div>

          <div className="shrink-0 px-4 pb-4 md:px-0 md:pb-1">
            {draft.error && <p className="mb-2 text-center text-xs text-danger">{draft.error}</p>}
            <button type="button" disabled={!can} onClick={onPrimary} className="site-action w-full">
              {draft.busy ? "Saving..." : buttonLabel}
              <ArrowRight aria-hidden size={18} />
            </button>
            {draft.step === 9 && (
              <button type="button" className="site-action mt-2 w-full" onClick={() => void go(10, draft.tier ? {} : { tier: quote.recommended })}>
                {draft.photos.length ? "Continue" : "Continue without photos"}
              </button>
            )}
            {draft.step === 13 && !saveOnly && <p className="mt-1 text-center text-[11px] md:text-[13px] text-slate">Secure card payment</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({ title, body, children }: { title: string; body?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-1 md:flex-none md:pt-0">
      <h1 className="font-sans text-[26px] font-semibold leading-7 tracking-[-0.02em] md:text-4xl md:leading-tight">{title}</h1>
      {body && <p className="mt-1 text-sm leading-5 text-slate md:mt-2 md:text-base md:leading-6">{body}</p>}
      <div className="mt-3 flex min-h-0 flex-1 flex-col md:mt-6 md:gap-1 md:[&_button:enabled]:cursor-pointer md:[&_button.border-line:hover]:border-blue md:[&_.text-xs]:text-sm">{children}</div>
    </div>
  );
}

function PaymentOptions({
  price, deposit, value, onChange,
}: {
  price?: { low: number; high: number };
  deposit: number;
  value: Draft["payMethod"];
  onChange: (method: NonNullable<Draft["payMethod"]>) => void;
}) {
  // Only prefill hypothetical inputs while the site is using placeholder business data.
  const demo = business.financingPartner.startsWith("[") && business.phone.startsWith("[");
  const [apr, setApr] = useState(demo ? "9.99" : "");
  const [months, setMonths] = useState(demo ? "36" : "");
  const rate = Number(apr) / 1200;
  const term = Number(months);
  const valid = apr !== "" && rate >= 0 && Number.isFinite(rate) && Number.isInteger(term) && term > 0 && term <= 600;
  const factor = !valid ? null : rate === 0 ? 1 / term : rate / -Math.expm1(-term * Math.log1p(rate));
  const balance = (amount: number) => Math.max(0, amount - deposit);
  const amountText = (multiplier: number) => {
    if (!price) return "To be confirmed";
    const low = money(balance(price.low) * multiplier);
    const high = money(balance(price.high) * multiplier);
    return low === high ? low : `${low}–${high}`;
  };

  return (
    <>
      <p className="mb-3 text-sm text-slate">
        {price && <>Estimated total <strong className="text-ink">{range(price.low, price.high)}</strong>. </>}
        Your {money(deposit)} booking deposit goes toward this total.
      </p>
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {([
          ["install", "Pay at install", CreditCard],
          ["over_time", "Financing", CalendarDays],
        ] as const).map(([method, label, Icon]) => {
          const financing = method === "over_time";
          const selected = value === method;
          const monthly = financing && factor !== null;
          return (
            <button key={method} type="button" aria-pressed={selected} onClick={() => onChange(method)}
              className={`flex min-w-0 flex-col rounded-2xl border p-4 text-left transition md:p-5 ${selected
                ? "border-blue ring-2 ring-blue"
                : "border-line hover:border-blue hover:shadow-md"} ${financing
                ? "bg-linear-to-br from-[#102e5a] to-[#0b203c] text-white"
                : selected ? "bg-tint" : "bg-white"}`}>
              <span className="flex w-full items-center gap-2 font-semibold">
                <span className={`grid size-9 place-items-center rounded-xl ${financing ? "bg-blue" : "bg-tint text-blue-deep"}`}>
                  <Icon size={20} aria-hidden />
                </span>
                {financing && demo ? "Financing demo" : label}
                <span className={`ml-auto grid size-5 place-items-center rounded-full border ${selected ? "border-blue bg-blue text-white" : financing ? "border-white/60" : "border-slate/50"}`}>
                  {selected && <Check size={14} aria-hidden />}
                </span>
              </span>
              <span className="mt-3 text-[clamp(1.25rem,2.2vw,1.75rem)] leading-tight font-semibold tracking-tight md:mt-5">
                {amountText(monthly ? factor : 1)}{monthly && <span className="text-base">/mo</span>}
              </span>
              <span className={`mt-1 text-sm wrap-anywhere ${financing ? "text-blue-100" : "text-slate"}`}>
                {financing ? monthly ? `${months} months at ${apr}% fixed APR` : "Estimated amount to finance" : "Estimated balance at install"}
              </span>
              <span className={`mt-3 w-full border-t pt-3 text-sm ${financing ? "border-white/20 text-blue-100" : "border-line text-slate"}`}>
                {financing ? "Illustration only. No lender offer." : "Pay by card or bank transfer."}
              </span>
            </button>
          );
        })}
      </div>
      {price && (
        <details open={value === "over_time" && !demo} className="mt-3 text-sm">
          <summary className="cursor-pointer font-medium text-blue-deep">Adjust monthly estimate</summary>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label>Fixed APR (%)
              <input type="number" inputMode="decimal" min="0" step="any" value={apr} placeholder="Enter rate"
                onChange={(e) => setApr(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-base" />
            </label>
            <label>Term (months)
              <input type="number" inputMode="numeric" min="1" max="600" value={months} placeholder="Enter months"
                onChange={(e) => setMonths(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-base" />
            </label>
          </div>
          <p aria-live="polite" className="mt-2 text-sm text-slate">
            {valid && factor !== null ? `About ${amountText(factor)} per month. ` : apr && months ? "Check the rate and enter a whole number of months. " : ""}
            Assumes equal monthly payments and no fees. Financing is subject to approval. Actual rates and terms may vary.
          </p>
        </details>
      )}
    </>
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
    <div className="flex flex-col gap-2 md:grid md:grid-cols-2 md:gap-4 md:[&>*:last-child:nth-child(odd)]:col-span-2">
      {options.map(([id, title, body]) => {
        const selected = value === id;
        return (
          <button key={id} type="button" onClick={() => onChange(id)} className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left md:min-h-24 md:px-5 ${selected ? "border-blue bg-tint" : "border-line bg-white"}`}>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${selected ? "border-blue bg-blue" : "border-slate/40"}`}>
              {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            </span>
            <span>
              <span className="block text-[15px] font-medium leading-5 md:text-base">{title}</span>
              {body && <span className="block text-[12px] leading-4 md:mt-1 md:text-sm text-slate">{body}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
