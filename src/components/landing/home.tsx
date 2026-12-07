import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Camera,
  Check,
  Clock3,
  CreditCard,
  FileText,
  Phone,
  ScanLine,
  ShieldCheck,
  Truck,
  Wallet,
  Wrench,
} from "lucide-react";
import { business } from "@/config/business";
import { media } from "@/config/media";
import { includedInEveryLevel } from "@/lib/price-book";
import { money, range } from "@/lib/format";
import { heroExample, policyLine, startingRanges } from "@/lib/pricing";
import type { Settings } from "@/lib/types";
import { Logo } from "@/components/brand";
import { FaqList } from "./faq";

const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#heaters", label: "Water heaters" },
  { href: "/#included", label: "What's included" },
  { href: "/#faq", label: "FAQ" },
];

const hasPhone = !business.phone.startsWith("[");

export function HomePage({ settings }: { settings: Settings }) {
  const hero = heroExample(settings.priceBook);
  const starts = startingRanges(settings.priceBook);
  const policy = policyLine(settings.priceConfirmedOnSite);
  const onSite = settings.priceConfirmedOnSite;
  const priceFoot = onSite
    ? "Prices shown are estimated ranges. Final price confirmed on site."
    : "Prices shown are set for the quoted scope. Work outside that scope is a separate line.";

  const faqs = [
    {
      q: "Do I need a permit?",
      a: "Yes. California requires a permit for water heater replacement. In the City of Sacramento the permit fee is about $75 base, roughly $89 to $95 all-in. We pull the permit and schedule the inspection.",
    },
    {
      q: "Are earthquake straps required?",
      a: "Yes. California requires water heaters to be braced or strapped. Two straps go in the upper and lower thirds of the tank, with the lower strap at least 4 inches above the controls. Straps are included in every install.",
    },
    {
      q: "How long does a water heater last?",
      a: "Most tank water heaters last about 8 to 12 years. Tankless units often last longer, about 20 years, and need descaling in hard water. Age is one of the things we read from the data plate.",
    },
    {
      q: "Can I switch to tankless?",
      a: `Yes. A tank to tankless switch is a conversion, not a same-type swap. It often needs a larger gas line and new venting. Estimates start from ${money(starts.tanklessFrom)}. Your photos tighten the range.`,
    },
    {
      q: "How does the $100 deposit work?",
      a: "The $100 is credited at install. It is refundable with 24 or more hours' notice. It holds the arrival window you pick. Only the deposit is due when you book.",
    },
    {
      q: "Is the estimate my final price?",
      a: onSite
        ? "The range is an estimate from your answers and photos. Your tech confirms the price on site before work starts. If that check changes the price and you decline, the deposit is refundable."
        : "This office is set to a set price for the scope in your quote. If the site shows work that was not in the quote, that work is priced as its own line before anyone starts.",
    },
  ];

  return (
    <div className="bg-white text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>

      {/* Utility bar */}
      <div className="bg-night text-white/80">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between gap-4 px-4 text-[12.5px] sm:px-6">
          <p className="truncate">Water heater replacement · Sacramento area</p>
          <p className="hidden items-center gap-4 sm:flex">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-brand" aria-hidden /> Permit pulled for you</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-brand" aria-hidden /> Earthquake straps included</span>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Hot Water Experts home" className="shrink-0">
            <Logo className="h-8 w-auto" />
          </Link>
          <nav className="hidden items-center gap-8 text-[14.5px] font-medium text-slate md:flex">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="transition-colors hover:text-ink">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {hasPhone && (
              <a href={`tel:${business.phone}`} className="hidden items-center gap-2 text-sm font-semibold lg:inline-flex">
                <Phone className="h-4 w-4 text-blue" aria-hidden />
                {business.phone}
              </a>
            )}
            <Link href="/estimate" className="btn-pill btn-pill-blue min-h-10 px-4 text-sm">
              Get my price
            </Link>
          </div>
        </div>
        <details className="group border-t border-line px-4 md:hidden">
          <summary className="flex list-none items-center justify-between py-2.5 text-sm font-medium text-slate [&::-webkit-details-marker]:hidden">
            Menu
            <span className="text-lg leading-none transition-transform group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <div className="flex flex-col pb-3 text-[15px] font-medium">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="border-t border-line py-3 first:border-t-0">
                {item.label}
              </a>
            ))}
          </div>
        </details>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-tint/70 via-white to-white">
          <div className="grid-backdrop pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-20">
            <div className="animate-rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-blue/15 bg-white px-3 py-1.5 text-[13px] font-medium text-graphite shadow-[var(--shadow-card)]">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden />
                Pick your install time online
              </p>
              <h1 className="mt-6 text-[44px] leading-[1.02] sm:text-[56px] lg:text-[64px]">
                Hot water back.
                <br />
                <span className="text-blue">Price upfront.</span>
              </h1>
              <p className="mt-5 max-w-[34rem] text-lg leading-8 text-slate">
                Snap a few photos of your water heater and see your price in minutes. Pick an install time and lock it with a $100 refundable deposit.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/estimate" className="btn-pill btn-pill-blue px-6 text-base">
                  Get my instant estimate
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a href="#how" className="btn-pill btn-pill-outline px-6 text-base">
                  See how it works
                </a>
              </div>
              <ul className="mt-8 grid gap-x-6 gap-y-2.5 text-[15px] text-graphite sm:grid-cols-2">
                {[
                  "Estimate from your photos",
                  "No home visit to get a price",
                  "$100 deposit, credited at install",
                  "Refundable with 24+ hours' notice",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue/10">
                      <Check className="h-3 w-3 text-blue" strokeWidth={3} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative animate-rise [animation-delay:80ms]">
              <div className="relative overflow-hidden rounded-[28px] shadow-[var(--shadow-float)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.hero} alt={media.heroAlt} className="aspect-[4/5] w-full object-cover object-[60%_center] sm:aspect-[5/5] lg:aspect-[4/5]" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/55 to-transparent" aria-hidden />
              </div>

              <aside className="absolute -bottom-8 left-4 right-4 rounded-2xl border border-white/60 bg-white/95 p-5 shadow-[var(--shadow-lift)] backdrop-blur sm:left-auto sm:right-6 sm:w-[340px] lg:-left-10 lg:right-auto">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Example estimate</p>
                  <span className="rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">Ready</span>
                </div>
                <p className="mt-2 text-lg font-semibold tracking-tight">{hero.label}</p>
                <p className="text-sm text-slate">{hero.detail}</p>
                <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
                  <div>
                    <p className="text-xs text-slate">Estimated total</p>
                    <p className="num mt-0.5 text-xl font-medium">{range(hero.low, hero.high)}</p>
                  </div>
                  <p className="text-right text-xs text-slate">
                    Deposit
                    <span className="block font-semibold text-ink">$100</span>
                  </p>
                </div>
                <p className="mt-3 text-[11.5px] leading-4 text-muted">{policy}</p>
              </aside>
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="border-y border-line bg-white pt-6 lg:pt-0">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px bg-line px-0 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Camera, "Upfront estimate", "From your photos"],
              [FileText, "Permit handled", "We pull it and book inspection"],
              [CalendarCheck, "Pick your time", "Choose a day and window online"],
              [ShieldCheck, onSite ? "Price confirmed on site" : "Set price upfront", onSite ? "Before work starts" : "For the quoted scope"],
            ].map(([Icon, title, body]) => {
              const I = Icon as typeof Camera;
              return (
                <div key={String(title)} className="flex items-start gap-3 bg-white px-4 py-5 sm:px-6 sm:py-6">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tint text-blue">
                    <I className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold">{String(title)}</p>
                    <p className="mt-0.5 text-sm leading-5 text-slate">{String(body)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Water heater types */}
        <section id="heaters" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead
              eyebrow="Water heaters"
              title="Every type, priced before we arrive."
              body={onSite
                ? "Estimated starting ranges, installed. Your photos and an on-site check set the final price."
                : "Estimated starting ranges, installed. The price you accept is the set price for that scope."}
            />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                [media.tank, media.tankAlt, "Gas or electric tank", "Same-type swap. The fastest path back to hot water.", `From ${money(starts.same.low)}`, "Most popular"],
                [media.tankless, media.tanklessAlt, "Tankless", "Endless hot water from a compact, wall-mounted unit.", `From ${money(starts.tanklessFrom)}`, ""],
                [media.heatPump, media.heatPumpAlt, "Heat pump", "The most efficient option for electric homes.", `From ${money(starts.heatPumpFrom)}`, ""],
              ].map(([src, alt, title, body, price, badge]) => (
                <Link
                  key={title}
                  href="/estimate"
                  className="group card flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[var(--shadow-lift)]"
                >
                  <div className="relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={alt} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    {badge && (
                      <span className="absolute left-4 top-4 rounded-full bg-white px-2.5 py-1 text-xs font-semibold shadow-[var(--shadow-card)]">{badge}</span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                    <p className="mt-1.5 flex-1 text-[15px] leading-6 text-slate">{body}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                      <p>
                        <span className="num text-[15px] font-medium">{price}</span>
                        <span className="ml-1 text-xs text-muted">est. installed</span>
                      </p>
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-mist text-ink transition-colors group-hover:bg-blue group-hover:text-white">
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-24 bg-mist py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead eyebrow="How it works" title="From photo to install date in four steps." center />
            <ol className="relative mt-14 grid gap-5 md:grid-cols-4">
              <span className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-line-strong md:block" aria-hidden />
              {[
                ["Answer a few taps", "One question per screen. Type, location, age, and what you want next."],
                ["Snap your water heater", "A short photo checklist. We read the data plate for you."],
                ["See your estimate", "Good, better, and best options, each with a clear price."],
                ["Lock your date with $100", "Pick a time. Credited at install, refundable with 24+ hours' notice."],
              ].map(([title, body], index) => (
                <li key={title} className="relative text-center">
                  <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white font-display text-xl font-semibold text-blue shadow-[var(--shadow-card)]">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-[17px] font-semibold tracking-tight">{title}</h3>
                  <p className="mx-auto mt-2 max-w-[16rem] text-[15px] leading-6 text-slate">{body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 text-center">
              <Link href="/estimate" className="btn-pill btn-pill-ink px-6">
                Start my estimate
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <p className="mt-3 text-sm text-slate">Takes about 3 minutes.</p>
            </div>
          </div>
        </section>

        {/* Photo estimate */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
            <div className="relative">
              <div className="overflow-hidden rounded-[28px] shadow-[var(--shadow-lift)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.tank} alt={media.tankAlt} className="aspect-[5/4] w-full object-cover" />
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-[var(--shadow-lift)] backdrop-blur sm:right-auto">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tint text-blue">
                  <ScanLine className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs text-slate">Read from your data plate</p>
                  <p className="text-[15px] font-semibold">Natural gas · 50 gal · 2014</p>
                </div>
              </div>
            </div>
            <div>
              <p className="eyebrow">Photo estimate</p>
              <h2 className="mt-3 text-4xl leading-[1.08] sm:text-[44px]">Snap a photo. We read the details.</h2>
              <p className="mt-5 text-lg leading-8 text-slate">
                Your data plate tells us the fuel, size, and age. A few more photos show the venting, gas line, and water connections, so your estimate fits your setup.
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  ["Data plate", "Fuel, size, and age"],
                  ["Whole unit", "And the space around it"],
                  ["Connections", "Vent, gas line, and water lines"],
                ].map(([title, body]) => (
                  <li key={title} className="flex items-center gap-4 rounded-xl border border-line px-4 py-3">
                    <Camera className="h-5 w-5 shrink-0 text-blue" aria-hidden />
                    <span className="text-[15px]">
                      <span className="font-semibold">{title}</span>
                      <span className="text-slate"> · {body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/estimate" className="btn-pill btn-pill-blue mt-8 px-6">
                Start with a photo
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        {/* What's included */}
        <section id="included" className="scroll-mt-24 border-y border-line bg-white py-20 lg:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <SectionHead
              eyebrow="Every install"
              title="The basics are always included."
              body="Every level in your estimate comes with the parts and paperwork a California install needs."
            />
            <ul className="grid gap-3 sm:grid-cols-2">
              {includedInEveryLevel.map((item, index) => {
                const icons = [FileText, ShieldCheck, Truck, Wrench, Clock3];
                const I = icons[index % icons.length];
                return (
                  <li key={item} className="flex items-center gap-4 rounded-2xl bg-mist px-5 py-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-blue shadow-[var(--shadow-card)]">
                      <I className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="text-[15px] font-medium">{item}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Booking */}
        <section className="relative overflow-hidden bg-night py-20 text-white lg:py-28">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-blue/25 blur-[120px]" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="eyebrow text-brand">Book with confidence</p>
              <h2 className="mt-3 text-4xl leading-[1.08] sm:text-[44px]">$100 refundable deposit locks your date.</h2>
              <p className="mt-5 max-w-md text-lg leading-8 text-white/70">
                Credited at install. Refundable with 24+ hours&apos; notice. Pick the day and arrival window that work for you.
              </p>
              <div className="mt-8 grid max-w-md gap-3 sm:grid-cols-3">
                {[
                  ["$100 today", "Only the deposit"],
                  ["Pay at install", "Card or bank"],
                  ["Over time", "Subject to approval"],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-xs text-white/60">{body}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-white p-5 text-ink shadow-[var(--shadow-float)] sm:p-6">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Pick your install date</p>
                <p className="text-sm text-slate">Oct 2026</p>
              </div>
              <div className="mt-4 grid grid-cols-6 gap-2 text-center">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-xs font-medium text-muted">{day}</div>
                ))}
                {["26", "27", "28", "29", "30", "31"].map((day) => (
                  <div key={day} className={`num rounded-xl py-3 text-sm ${day === "27" ? "bg-blue font-medium text-white shadow-[0_6px_16px_-6px_rgba(47,111,235,0.6)]" : "bg-mist"}`}>
                    {day}
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs font-medium text-slate">Arrival window · Tue, Oct 27</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                {["8 to 10 AM", "10 AM to 12 PM", "12 to 2 PM", "2 to 4 PM"].map((window, index) => (
                  <div key={window} className={`rounded-xl border px-3 py-2.5 ${index === 1 ? "border-blue bg-tint font-medium text-blue-deep" : "border-line"}`}>
                    {window}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between rounded-xl bg-mist px-4 py-3 text-sm">
                <span className="text-slate">Due today</span>
                <span className="font-semibold">$100 deposit</span>
              </div>
            </div>
          </div>
        </section>

        {/* Payment */}
        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead
              eyebrow="Payment"
              title="Pay at install, or spread it out."
              body={`Plans are shown after a quick check, subject to approval. No rates are shown before then. Financing partner: ${business.financingPartner}`}
            />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                [CreditCard, "Pay at install", "Card or bank payment when the job is done."],
                [Wallet, "Pay over time", "See plans after a quick check. Subject to approval."],
                [CalendarCheck, "$100 today", "Only the deposit is due when you book."],
              ].map(([Icon, title, body]) => {
                const I = Icon as typeof Camera;
                return (
                  <article key={String(title)} className="card p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-tint text-blue">
                      <I className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight">{String(title)}</h3>
                    <p className="mt-1.5 text-[15px] leading-6 text-slate">{String(body)}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-mist py-20 lg:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <SectionHead eyebrow="FAQ" title="Questions, answered." body="Straight answers on permits, pricing, and booking." />
              <Link href="/estimate" className="btn-pill btn-pill-ink mt-8 hidden px-6 lg:inline-flex">
                Get my price
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <FaqList items={faqs} />
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 py-16 sm:px-6 lg:py-24">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-blue px-6 py-14 text-white sm:px-12 lg:py-20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media.techWall} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" />
            <div className="absolute inset-0 bg-gradient-to-r from-blue via-blue/90 to-blue/40" aria-hidden />
            <div className="relative max-w-xl">
              <h2 className="text-4xl leading-[1.05] sm:text-5xl">See your price before anyone visits.</h2>
              <p className="mt-4 text-lg leading-8 text-white/85">Instant estimate from photos. A $100 refundable deposit locks your install date.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/estimate" className="btn-pill btn-pill-white px-6 text-base">
                  Get my instant estimate
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                {hasPhone && (
                  <a href={`tel:${business.phone}`} className="btn-pill btn-pill-ghost px-6 text-base">
                    <Phone className="h-4 w-4" aria-hidden />
                    {business.phone}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-night text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo reversed className="h-9 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-6 text-white/60">{priceFoot}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="hover:text-white">{item.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">Get started</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              <li><Link href="/estimate" className="hover:text-white">Instant estimate</Link></li>
              <li><Link href="/estimate" className="hover:text-white">Book an install</Link></li>
              <li><Link href="/login" className="hover:text-white">Staff sign in</Link></li>
            </ul>
          </div>
          <div className="space-y-1.5 text-sm text-white/60">
            <p className="mb-4 text-sm font-semibold text-white">Contact</p>
            <p>Phone: {business.phone}</p>
            <p>Hours: {business.hours}</p>
            <p>License: {business.license}</p>
            <p>Service area: {business.serviceArea}</p>
            <p>{business.address}</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {new Date().getFullYear()} {business.name}</p>
            <p className="flex gap-5">
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
              <Link href="/terms" className="hover:text-white">Terms</Link>
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur md:hidden">
        <Link href="/estimate" className="btn-pill btn-pill-blue w-full">
          Get my instant estimate
        </Link>
      </div>
      <div className="h-[74px] md:hidden" aria-hidden />
    </div>
  );
}

function SectionHead({ eyebrow, title, body, center = false }: { eyebrow: string; title: string; body?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-4xl leading-[1.08] sm:text-[44px]">{title}</h2>
      {body && <p className="mt-4 text-lg leading-8 text-slate">{body}</p>}
    </div>
  );
}
