import Link from "next/link";
import { CalendarPreview, type DaySlot } from "@/components/install-calendar";
import { ArrowRight, Menu, MapPin, CalendarCheck, Camera, Clock3, ShieldCheck } from "lucide-react";
import { business } from "@/config/business";
import { heaterImages, media } from "@/config/media";
import { money } from "@/lib/format";
import { heroExample, policyLine, startingRanges } from "@/lib/pricing";
import type { Settings } from "@/lib/types";
import { Logo } from "@/components/brand";
import { FaqList } from "./faq";

const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#heaters", label: "Water heaters" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#schedule", label: "Availability" },
  { href: "/#faq", label: "FAQ" },
];

export function HomePage({ settings, days }: { settings: Settings; days: DaySlot[] }) {
  const hero = heroExample(settings.priceBook);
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
      q: "How does the $100 deposit work?",
      a: "The $100 is credited at install. It is refundable with 24 or more hours' notice. It holds the arrival window you pick. Only the deposit is due when you book.",
    },
    {
      q: "Is the estimate my final price?",
      a: settings.priceConfirmedOnSite
        ? "The range is an estimate from your answers and photos. Your tech confirms the price on site before work starts. If that check changes the price and you decline, the deposit is refundable."
        : "This office is set to a set price for the scope in your quote. If the site shows work that was not in the quote, that work is priced as its own line before anyone starts.",
    },
  ];

  return (
    <div className="bg-white text-[#121619] [--color-blue:#387BF2] [--color-ink:#121619] [&_.btn-pill-blue]:bg-[#387BF2] [&_.btn-pill-blue:hover]:bg-[#205ed0]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 lg:h-20 max-w-6xl items-center justify-between gap-2 px-4">
          <Link href="/" aria-label="Hot Water Experts home">
            <Logo className="h-6 w-auto sm:h-10" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-graphite lg:flex">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-ink">
                {item.label}
              </a>
            ))}
          </nav>
          <Link href="/estimate" className="btn-pill btn-pill-ink ml-auto h-10 shrink-0 px-3! text-sm! lg:ml-0 lg:h-11 lg:px-5!">
            Get my price <ArrowRight size={16} className="hidden sm:block" />
          </Link>
          <details className="lg:hidden">
          <summary aria-label="Navigation menu" className="grid size-9 cursor-pointer list-none place-items-center"><Menu size={22} /></summary>
          <div className="absolute inset-x-0 top-full flex flex-col gap-4 border-t border-line bg-white p-5 text-sm shadow-lg">
            {nav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          </details>
        </div>
      </header>

      <main id="main">
        <section className="relative isolate overflow-hidden bg-[#081316] text-white">
          <div className="relative -z-10 h-[clamp(290px,81vw,420px)] md:absolute md:inset-0 md:h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/waterfall.webp" alt="Hot Water Experts tankless water heater in front of a forest waterfall" fetchPriority="high"
              className="h-full w-full object-cover object-[94%_center] md:object-[70%_center] lg:object-[65%_center]" />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,#081316_0%,transparent_27%)] md:bg-[linear-gradient(90deg,rgba(6,14,19,.85),rgba(6,14,19,.55)_39%,transparent_67%)]" />
          </div>
          <div className="mx-auto flex max-w-6xl flex-col justify-center px-5 pb-10 max-md:-mt-4 md:min-h-[clamp(510px,43vw,810px)] md:px-4 md:py-16">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase sm:text-xs">
              <MapPin size={16} className="text-[#74aaff]" /> Greater Sacramento
            </p>
            <h1 className="mt-5 text-[clamp(2.65rem,9vw,4rem)] leading-[1.04] tracking-[-0.045em] md:text-[clamp(2.8rem,5.5vw,5rem)]">
              Hot water.<br />
              <span className="font-serif font-normal tracking-[-0.045em] italic">On your schedule.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/90 md:max-w-[44%] lg:text-lg">
              Get an instant water heater replacement estimate, compare your options and choose an installation time online.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-6">
              <Link href="/estimate" className="btn-pill btn-pill-blue h-14 px-6! text-base! font-semibold! max-sm:w-full">
                Get my instant estimate <ArrowRight size={18} />
              </Link>
              <a href="#schedule" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold hover:underline max-sm:w-full md:min-h-14 md:border md:border-white/50 md:bg-black/40 md:px-4 md:backdrop-blur-sm">
                <CalendarCheck size={18} /> See availability
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-[#f4f8ff]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 py-8 lg:grid-cols-4">
            {[
              [Camera, "Upfront estimate", "From your photos"],
              [ShieldCheck, "$100 refundable deposit", "Credited at install"],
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
              <article key={String(title)} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={String(src)} alt={String(alt)} loading="lazy" className="h-44 w-full bg-linear-to-b from-[#f8faff] to-[#eaf1fb] object-contain p-4 sm:h-64 sm:p-6" />
                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <h3 className="font-sans text-base font-semibold tracking-normal sm:text-xl">{title}</h3>
                  <p className="mt-1 mb-5 text-sm leading-6 text-slate">{body}</p>
                  <p className="mt-auto border-t border-line pt-4 text-sm font-semibold text-ink sm:text-lg">{price}</p>
                  <Link href="/estimate" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-deep sm:text-sm">
                    See my estimate <ArrowRight size={16} className="max-[360px]:hidden" />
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

        <section id="how" className="scroll-mt-24 bg-mist py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-4xl">How it works.</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {[
                ["1", "Tell us about your heater", "Choose your heater type, location and age.", media.sink],
                ["2", "Snap your water heater", "A short photo checklist. We read the data plate for you.", media.tank],
                ["3", "See your estimate", "Good, better, and best, each as an estimated range.", media.heatPump],
                ["4", "Lock your date with $100", "Pick a time. Credited at install, refundable with 24+ hours' notice.", media.techWall],
              ].map(([n, title, body, src]) => (
                <article key={n} className="overflow-hidden rounded-3xl bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-36 w-full object-cover" />
                  <div className="p-4">
                    <p className="text-xs font-semibold tracking-wider text-blue-deep uppercase">Step 0{n}</p>
                    <h3 className="mt-1 font-sans text-base font-semibold tracking-normal">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate">{body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media.tech} alt={media.techAlt} loading="lazy" className="h-[420px] w-full object-cover" />
            <p className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 px-4 py-3 text-sm">
              Example data plate · Natural gas · 50 gal · 2014
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-blue-deep">PHOTO ESTIMATE</p>
            <h2 className="mt-2 text-4xl">What to photograph for your estimate.</h2>
            <p className="mt-4 text-base leading-7 text-slate">
              Your data plate tells us the fuel, size, and age. A few more photos show the venting, gas line, and water connections, so your estimate fits your setup.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>Data plate: fuel, size, age</li>
              <li>Whole unit and its space</li>
              <li>Vent, gas line, water connections</li>
            </ul>
            <Link href="/estimate" className="btn-pill btn-pill-blue mt-6">
              Start with a photo
            </Link>
          </div>
        </section>

        <section id="schedule" className="scroll-mt-20 bg-[#121619] py-14 text-white sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <CalendarCheck size={32} className="text-[#6fa5ff]" />
              <h2 className="mt-5 text-4xl leading-tight sm:text-5xl">When would you like us to arrive?</h2>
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

        <section className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
          <h2 className="text-4xl">Compare payment options.</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <article className="rounded-3xl border border-line p-7">
              <h3 className="text-xl font-semibold">Pay at installation</h3>
              <p className="mt-2 leading-6 text-slate">Pay the remaining balance by card or bank transfer when the job is complete.</p>
            </article>
            <article className="rounded-3xl bg-tint p-7">
              <h3 className="text-xl font-semibold">Explore monthly payments</h3>
              <p className="mt-2 leading-6 text-slate">Use the calculator in your estimate to try different rates and terms. Financing is subject to approval.</p>
              <Link href="/estimate" className="mt-4 inline-flex items-center gap-2 font-medium text-blue-deep">Estimate my payment <ArrowRight size={16} /></Link>
            </article>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-24 bg-mist py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-4xl">What’s in your estimate?</h2>
            <p className="mt-3 text-slate">Sample installation · {hero.label} in a garage</p>
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              <article className="rounded-3xl bg-white p-5">
                <p className="text-sm text-slate">Your photo readout</p>
                <p className="mt-3 text-lg font-medium">Natural gas, 50 gal, 2014</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.tank} alt="" className="mt-4 h-36 w-full rounded-2xl object-cover" />
              </article>
              <article className="rounded-3xl bg-white p-5">
                <p className="text-sm text-slate">Your estimate, itemized</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex justify-between"><span>Good</span><span className="num">$1,895 to $2,365</span></li>
                  <li className="flex justify-between"><span>Better</span><span className="num">$2,095 to $2,565</span></li>
                  <li className="flex justify-between"><span>Best</span><span className="num">$2,395 to $2,590</span></li>
                </ul>
                <p className="mt-3 text-xs text-slate">{policy}</p>
              </article>
              <article className="overflow-hidden rounded-3xl bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.tech} alt={media.techAlt} className="h-40 w-full object-cover" />
                <div className="p-5">
                  <p className="text-sm text-slate">Your booking</p>
                  <p className="mt-2 font-medium">Date, arrival window, $100 deposit</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-16">
          <h2 className="text-4xl">Questions, answered.</h2>
          <div className="mt-6">
            <FaqList items={faqs} />
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#121619] text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.techWall} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-ink/70" />
          <div className="relative mx-auto max-w-6xl px-4 py-20">
            <p className="text-xs font-medium tracking-[0.14em] text-white/70">READY WHEN YOU ARE</p>
            <h2 className="mt-2 max-w-xl text-4xl md:text-5xl">See your price before anyone visits.</h2>
            <p className="mt-4 max-w-lg text-white/80">Instant estimate from photos. A $100 refundable deposit locks your install date.</p>
            <Link href="/estimate" className="btn-pill btn-pill-white mt-6">
              Get my instant estimate
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-[#121619] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo reversed className="h-9 w-auto" />
            <p className="mt-4 text-sm text-white/70">{business.name}</p>
            <p className="mt-2 text-sm text-white/70">{priceFoot}</p>
          </div>
          <div>
            <p className="text-sm font-medium">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">Get started</p>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li><Link href="/estimate">Instant estimate</Link></li>
              <li><Link href="/estimate">Book an install</Link></li>
              <li><Link href="/login">Staff sign in</Link></li>
            </ul>
          </div>
          <div className="text-sm text-white/70">
            {business.phone.startsWith("[") ? <p>Serving Greater Sacramento</p> : <>
            <p>Phone: {business.phone}</p>
            <p className="mt-1">Hours: {business.hours}</p>
            <p className="mt-1">License: {business.license}</p>
            <p className="mt-1">Service area: {business.serviceArea}</p>
            <p className="mt-1">{business.address}</p>
            </>}
            <p className="mt-3 flex gap-4">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
