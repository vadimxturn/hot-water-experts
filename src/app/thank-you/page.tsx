import Link from "next/link";
import { CalendarCheck, Check } from "lucide-react";
import { Logo } from "@/components/brand";
import { business } from "@/config/business";
import { formatLongDate, money, range } from "@/lib/format";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "You're booked" };

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ lead?: string }>;
}) {
  const { lead: leadId } = await searchParams;
  const db = await getDb();
  const lead = db.leads.find((row) => row.id === leadId);
  const job = lead?.jobId ? db.jobs.find((row) => row.id === lead.jobId) : undefined;
  const booked = Boolean(lead?.depositPaid && job);

  return (
    <main className="min-h-dvh bg-canvas px-4 py-10 text-ink sm:py-16">
      <div className="mx-auto w-full max-w-lg">
        <Link href="/" aria-label="Hot Water Experts home">
          <Logo className="mx-auto h-8 w-auto" />
        </Link>
        <div className="card animate-rise mt-8 overflow-hidden">
          <div className="bg-gradient-to-b from-tint to-white px-6 pb-6 pt-10 text-center sm:px-8">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success text-white shadow-[0_8px_24px_-8px_rgba(21,128,61,0.6)]">
              <Check className="h-7 w-7" strokeWidth={3} aria-hidden />
            </div>
            <h1 className="mt-5 text-[32px] leading-tight">
              {booked ? "You're booked." : "We have your estimate."}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-[15px] leading-6 text-slate">
              {booked
                ? `Your $${db.settings.depositAmount} deposit is recorded and your install window is held.`
                : "The office can follow up. We will not text you unless you agreed."}
            </p>
          </div>
          <div className="px-6 pb-8 sm:px-8">
            {lead && (
              <div className="divide-y divide-line rounded-2xl border border-line text-sm">
                {booked && (
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <CalendarCheck className="h-5 w-5 shrink-0 text-blue" aria-hidden />
                    <div>
                      <p className="font-semibold">{lead.installDate ? formatLongDate(lead.installDate) : "Date pending"}</p>
                      <p className="text-slate">Arrival {lead.window}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <p className="font-medium">{lead.quoteLabel || lead.summary}</p>
                  {lead.quoteLow && lead.quoteHigh && <p className="num shrink-0 text-right">{range(lead.quoteLow, lead.quoteHigh)}<span className="block text-xs text-muted">estimated</span></p>}
                </div>
                {booked && (
                  <div className="px-4 py-3.5">
                    <p>{money(db.settings.depositAmount)} paid · Credited at install</p>
                    {lead.paymentMode === "stub" && <p className="mt-1 text-xs text-slate">Demo payment. Stripe was not charged.</p>}
                  </div>
                )}
              </div>
            )}
            <div className="mt-7">
              <p className="text-[15px] font-semibold">What happens next</p>
              <ol className="mt-3 space-y-3 text-sm leading-6 text-slate">
                {[
                  "Hot Water Experts texts and emails your confirmation when messaging is connected.",
                  db.settings.priceConfirmedOnSite
                    ? "Your tech checks the setup and confirms the price before starting."
                    : "The price you accepted is the set price for this scope.",
                  "Need to change? Reschedule or cancel with 24+ hours' notice for a refund of the deposit.",
                ].map((item, index) => (
                  <li key={item} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-tint text-xs font-semibold text-blue">{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-8 flex flex-col gap-2.5">
              {lead?.installDate && (
                <a href={`/api/calendar?lead=${lead.id}`} className="btn-pill btn-pill-blue">
                  Add to calendar
                </a>
              )}
              {job?.trackingToken && (
                <Link href={`/t/${job.trackingToken}`} className="btn-pill btn-pill-outline">
                  Open your install link
                </Link>
              )}
              <Link href="/" className="mt-1 text-center text-sm font-medium text-slate hover:text-ink">
                Back to the site
              </Link>
            </div>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate">
          <Link href="/privacy" className="underline">Privacy</Link>
          {" · "}
          <Link href="/terms" className="underline">Terms</Link>
          {" · "}
          {business.phone}
        </p>
      </div>
    </main>
  );
}
