import Link from "next/link";
import { CalendarPreview, type DaySlot } from "@/components/install-calendar";
import { ArrowRight, CreditCard, CalendarDays, MapPin, CalendarCheck, Camera, Clock3, ShieldCheck } from "lucide-react";
import { business } from "@/config/business";
import { heaterImages, media } from "@/config/media";
import { SiteHeader } from "./site-header";
import { money, range } from "@/lib/format";
import { quoteFor, policyLine, startingRanges } from "@/lib/pricing";
import type { Settings } from "@/lib/types";
import { Logo } from "@/components/brand";
import { FaqList } from "./faq";

import { AlertTriangle, ChevronRight } from "lucide-react";
import { heaterIssues } from "@/lib/heater-issues";
import { nav } from "./navigation";

export function HomePage({ settings, days }: { settings: Settings; days: DaySlot[] }) {
  const sample = quoteFor(settings, { currentType: "gas_tank", people: "3-4", location: "garage", nextType: "same" });
  const deposit = money(settings.depositAmount);
  const electric = settings.priceBook.find((item) => item.key === "electric_tank_50")?.good?.low;
  const starts = startingRanges(settings.priceBook);
  const policy = policyLine(settings.priceConfirmedOnSite);
  const priceFoot = settings.priceConfirmedOnSite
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
      q: `How does the ${deposit} deposit work?`,
      a: `Your ${deposit} deposit holds your arrival window and goes toward the installation cost. It’s refundable with at least 24 hours’ notice.`,
    },
    {
      q: "Is the estimate my final price?",
      a: settings.priceConfirmedOnSite
        ? "The range is an estimate from your answers and photos. Your tech confirms the price on site before work starts. If that check changes the price and you decline, the deposit is refundable."
        : "This office is set to a set price for the scope in your quote. If the site shows work that was not in the quote, that work is priced as its own line before anyone starts.",
    },
  ];

  return (
    <div className="bg-white pt-2 text-[#121619] sm:pt-4 [&_h2]:tracking-[-0.035em] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-blue [--color-blue:#387BF2] [--color-ink:#121619]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main" className="-mt-[72px] sm:-mt-24">
        <section className="relative isolate overflow-hidden bg-[#081316] pt-14 md:pt-0 text-white">
          <div aria-hidden className="absolute inset-x-0 top-0 -z-20 h-28 scale-110 bg-cover bg-right-top blur-md md:hidden" style={{ backgroundImage: "url(/photos/waterfall.webp)" }} />
          <div className="relative -z-10 h-[clamp(290px,81vw,420px)] md:absolute md:inset-x-0 md:bottom-0 md:h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/waterfall.webp" alt="Hot Water Experts tankless water heater in front of a forest waterfall" fetchPriority="high"
              className="h-full w-full object-cover object-[94%_center] md:object-[74%_center] lg:object-[68%_center] 2xl:object-[center_32%]" />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,#081316_0%,transparent_27%)] md:bg-[linear-gradient(90deg,rgba(6,14,19,.85),rgba(6,14,19,.55)_39%,transparent_67%)]" />
          </div>
          <div className="mx-auto flex max-w-6xl flex-col justify-center px-5 pb-10 max-md:-mt-4 md:min-h-[max(650px,46vw)] md:px-8 md:pt-32 md:pb-14 xl:px-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase sm:text-xs">
              <MapPin size={16} className="text-[#74aaff]" /> Greater Sacramento
            </p>
            <h1 className="mt-5 text-[clamp(2.65rem,9vw,4rem)] leading-[1.04] tracking-[-0.045em] md:text-[clamp(2.8rem,5.5vw,5rem)]">
              Hot water.<br />
              <span className="font-serif font-normal tracking-[-0.045em] italic">On your schedule.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/90 md:max-w-[44%] lg:text-lg">
              Compare water heater replacement prices, get an instant estimate and book your installation online.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4 md:max-lg:max-w-[45%] md:max-lg:gap-3">
              <Link href="/estimate" className="site-action max-sm:w-full">
                Get my estimate <ArrowRight size={18} />
              </Link>
              <a href="#schedule" className="site-action max-sm:w-full">
                See availability <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-[#f4f8ff]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 py-8 lg:grid-cols-4">
            {[
              [Camera, "Upfront estimate", "From your photos"],
              [ShieldCheck, `${deposit} refundable deposit`, "Credited at install"],
              [CalendarCheck, "Pick your install time", "Choose it online"],
              [Clock3, settings.priceConfirmedOnSite ? "Price confirmed on site" : "Set price upfront", settings.priceConfirmedOnSite ? "Before work starts" : "For the quoted scope"],
            ].map(([Icon, title, body]) => (
              <div key={String(title)} className="flex flex-col gap-3 sm:flex-row">
                <Icon className="size-10 shrink-0 rounded-xl bg-white p-2 text-[#387BF2] shadow-sm" aria-hidden />
                <div>
                  <p className="text-sm font-medium">{String(title)}</p>
                  <p className="text-sm text-slate">{String(body)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="problems" aria-labelledby="problem-title" className="scroll-mt-24 border-b border-line bg-[radial-gradient(ellipse_at_center,#ffe9dc_0%,#fff6f1_38%,#fafbfe_80%)] py-14 lg:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800">
                <AlertTriangle size={15} aria-hidden /> Warning signs
              </p>
              <h2 id="problem-title" className="mt-4 text-balance text-4xl leading-tight sm:text-5xl">
                What’s going on with <span className="text-[#c54219]">your water heater?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-7 text-slate">
                Choose what you’ve noticed, then enter your ZIP code to start a replacement estimate.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-11 lg:grid-cols-[1fr_19%_1fr] lg:grid-rows-3 lg:gap-x-3 lg:gap-y-5">
              <div aria-hidden className="relative hidden lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:block">
                <div className="absolute inset-x-[24%] bottom-0 h-3 rounded-full bg-black/25 blur-md" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heaterImages.gas_tank} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-125 object-contain drop-shadow-xl" />
              </div>
              {heaterIssues.map(({ id, title, detail, position }) => (
                <Link key={id} href={`/estimate?issue=${id}`}
                  className="group flex items-center gap-3 rounded-2xl border border-orange-100 bg-white p-3 shadow-[0_4px_16px_#40220a05] transition hover:border-blue hover:shadow-md sm:min-h-32 lg:gap-4 lg:p-4">
                  <span aria-hidden className="size-14 shrink-0 rounded-xl bg-cover lg:size-[72px]"
                    style={{ backgroundImage: "url(/photos/symptoms.webp)", backgroundSize: "300% 200%", backgroundPosition: position }} />
                  <span className="flex-1">
                    <span className="block font-semibold tracking-tight text-ink group-hover:text-blue-deep xl:text-lg">{title}</span>
                    <span className="mt-1 block text-sm leading-5 text-slate">{detail}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-blue-deep transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              ))}
            </div>
            <div className="mt-9 text-center">
              <a href="#heaters" className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-blue-deep hover:underline">
                Just planning ahead? Compare water heaters <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>

        <section id="heaters" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
          <p className="text-xs font-semibold tracking-[0.14em] text-blue-deep">WATER HEATERS</p>
          <h2 className="mt-2 text-4xl">Find the right water heater.</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {[
              [heaterImages.gas_tank, "Natural gas storage water heater", "Gas tank", "Stores hot water using a gas burner.", `From ${money(starts.same.low)}`],
              [heaterImages.electric_tank, "Electric storage water heater", "Electric tank", "Heats stored water with electric elements.", electric != null ? `From ${money(electric)}` : "Request pricing"],
              [heaterImages.tankless, "Wall-mounted tankless gas water heater", "Tankless", "Heats water on demand and saves floor space.", `From ${money(starts.tanklessFrom)}`],
              [heaterImages.heat_pump, "Hybrid heat pump water heater", "Heat pump", "Uses heat from the surrounding air to warm water.", `From ${money(starts.heatPumpFrom)}`],
            ].map(([src, alt, title, body, price]) => (
              <article key={String(title)} className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:border-blue/50 hover:shadow-lg focus-within:ring-2 focus-within:ring-blue">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={String(src)} alt={String(alt)} loading="lazy" className="h-44 w-full bg-linear-to-b from-[#f8faff] to-[#eaf1fb] object-contain p-4 sm:h-64 sm:p-6" />
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <h3 className="font-sans text-base font-semibold tracking-normal sm:text-xl">{title}</h3>
                  <p className="mt-1 mb-5 text-sm leading-6 text-slate">{body}</p>
                  <p className="mt-auto border-t border-line pt-4 text-sm font-semibold text-ink sm:text-lg">{price}</p>
                  <Link href="/estimate" className="site-action mt-4 after:absolute after:inset-0">
                    <span className="sm:hidden">Estimate</span><span className="hidden sm:inline">Get my estimate</span>
                    <span className="sr-only"> for {title}</span><ArrowRight size={18} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate">
            {settings.priceConfirmedOnSite
              ? "Estimated starting ranges, installed. Your photos and an on-site check set the final price."
              : "Estimated starting ranges, installed. The price you accept is the set price for that scope."}
          </p>
        </section>

        <section id="how" className="scroll-mt-24 bg-[#f4f7fb] py-14 md:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 lg:grid-cols-2 lg:gap-20">
            <div className="relative overflow-hidden rounded-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.tech} alt={media.techAlt} loading="lazy" className="aspect-[5/3] w-full object-cover lg:aspect-square" />
              <details className="absolute inset-x-3 bottom-3 max-h-[90%] overflow-auto rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur sm:inset-x-6 sm:bottom-6">
                <summary className="cursor-pointer text-sm font-semibold text-ink"><Camera size={18} className="mx-2 inline text-blue-deep" /> What photos should I take?</summary>
                <p className="mt-3 text-sm leading-6 text-slate">Include the data plate, the whole heater and its surroundings, the vent, and the gas and water connections where visible.</p>
              </details>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-blue-deep">HOW IT WORKS</p>
              <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">From estimate to installation.</h2>
              <ol className="my-7 space-y-6">
                {[
                  ["Tell us about your heater", "Enter your ZIP code and choose your current heater. Add photos if you have them."],
                  ["Compare your options", "See estimated installation costs and compare replacement types."],
                  ["Choose your time", `Pick an arrival window and reserve it with a ${deposit} deposit, credited at installation.`],
                ].map(([title, copy], index) => (
                  <li key={title} className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-sm font-semibold text-blue-deep">0{index + 1}</span>
                    <div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate">{copy}</p></div>
                  </li>
                ))}
              </ol>
              <Link href="/estimate" className="site-action">Get my estimate <ArrowRight size={18} /></Link>
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto grid max-w-6xl scroll-mt-24 items-center gap-9 px-4 py-16 md:grid-cols-2 lg:gap-20 lg:py-24">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-blue-deep">PRICING & PAYMENT</p>
            <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">What will it cost?</h2>
            <p className="mt-4 max-w-md leading-7 text-slate">Your heater type, tank size and installation location help determine your estimate. Your booking deposit goes toward the total.</p>
            <div className="mt-7 flex gap-4">
              <CreditCard className="shrink-0 text-blue-deep" />
              <div><h3 className="font-semibold">Pay at installation</h3><p className="mt-1 text-sm leading-6 text-slate">Pay the remaining balance by card or bank transfer once the work is complete.</p></div>
            </div>
            <div className="mt-5 flex gap-4">
              <CalendarDays className="shrink-0 text-blue-deep" />
              <div><h3 className="font-semibold">Explore monthly payments</h3><p className="mt-1 text-sm leading-6 text-slate">Try different rates and terms in the estimate calculator. Financing is subject to approval.</p></div>
            </div>
          </div>
          <article className="rounded-3xl border border-line bg-white p-5 shadow-[0_14px_60px_#0b203c0e] sm:p-8">
            <div className="flex items-center gap-4 rounded-2xl bg-[#eef4ff] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heaterImages.gas_tank} alt="" loading="lazy" className="h-24 w-16 object-contain" />
              <div><p className="text-xs font-medium text-blue-deep">Sample estimate</p>
                <h3 className="mt-1 text-xl font-semibold">{sample.headline}</h3>
                <p className="mt-1 text-sm text-slate">Garage installation</p>
              </div>
            </div>
            <dl className="my-3 divide-y divide-line">
              {sample.tiers.map((tier) => (
                <div key={tier.tier} className="flex flex-wrap justify-between gap-2 py-4 text-sm sm:text-base">
                  <dt>{tier.label}</dt><dd className="font-semibold tabular-nums">{range(tier.low, tier.high)}</dd>
                </div>
              ))}
            </dl>
            <p className="mb-5 text-xs leading-5 text-slate">{policy}</p>
            <Link href="/estimate" className="site-action w-full">Get my estimate <ArrowRight size={18} /></Link>
          </article>
        </section>

        <section id="schedule" className="scroll-mt-28 bg-linear-to-br from-[#101b28] to-[#121619] py-14 text-white sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <CalendarCheck size={32} className="text-[#6fa5ff]" />
              <h2 className="mt-5 text-4xl leading-tight sm:text-5xl">Pick your installation date.</h2>
              <p className="mt-5 max-w-md leading-7 text-blue-100">
                Choose an available day and arrival window. We’ll carry your selection into your estimate. Your time is reserved once you book.
              </p>
              <div className="mt-7 border-t border-white/20 pt-6">
                <p className="text-lg font-semibold">{money(settings.depositAmount)} refundable booking deposit</p>
                <p className="mt-2 text-sm leading-6 text-blue-100">Credited toward installation. Refundable with at least 24 hours’ notice.</p>
              </div>
            </div>
            <CalendarPreview days={days} />
          </div>
        </section>

        <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-24 gap-8 px-4 py-16 lg:grid-cols-[1fr_1.65fr] lg:py-24">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-blue-deep">FAQ</p>
            <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">Common questions.</h2>
          </div>
          <FaqList items={faqs} />
        </section>
        <section className="bg-[#eef4ff] text-ink">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12">
            <h2 className="text-3xl sm:text-4xl">Ready to replace your water heater?</h2>
            <Link href="/estimate" className="site-action">Get my estimate <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>
      <footer className="bg-[#121619] text-white">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-[2fr_1fr_1fr]">
            <div className="col-span-2 sm:col-span-1">
              <Logo reversed className="h-9 w-auto" />
              <p className="mt-5 flex items-center gap-2 text-sm text-white/80"><MapPin size={16} /> Greater Sacramento</p>
              <p className="mt-3 max-w-sm text-xs leading-5 text-white/65">{priceFoot}</p>
              {[business.phone, business.hours, business.address, business.license, business.serviceArea].filter((value) => value && !value.startsWith("[")).map((value) => <p key={value} className="mt-2 text-sm">{value}</p>)}
            </div>
            <nav aria-label="Footer" className="flex flex-col gap-3 text-sm text-white/80">
              <h3 className="font-semibold text-white">Explore</h3>
              {nav.map(({ href, label }) => <a key={href} href={href} className="hover:underline">{label}</a>)}
            </nav>
            <div className="flex flex-col gap-3 text-sm text-white/80">
              <h3 className="font-semibold text-white">Get started</h3>
              <Link href="/estimate">Instant estimate</Link>
              <a href="#schedule">Check availability</a>
              <Link href="/login">Staff sign in</Link>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-5 border-t border-white/15 pt-6 text-xs text-white/70">
            <span className="mr-auto">© {new Date().getFullYear()} {business.name}</span>
            <Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
