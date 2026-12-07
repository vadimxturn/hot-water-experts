import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand";
import { RouteMap } from "@/components/route-map";
import { LiveRefresh } from "@/components/tracking/refresh";
import { RescheduleForm } from "@/components/tracking/reschedule-form";
import { business } from "@/config/business";
import { formatLongDate, money } from "@/lib/format";
import { jobBundle } from "@/lib/queries";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

const steps = [
  ["scheduled", "Scheduled"],
  ["en_route", "On the way"],
  ["arrived", "Arrived"],
  ["installing", "Installing"],
  ["complete", "Complete"],
] as const;

export default async function TrackingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb();
  const job = db.jobs.find((row) => row.trackingToken === token);
  if (!job) notFound();
  const bundle = jobBundle(db, job);
  const tech = bundle.tech;
  const status = job.fieldStatus;
  const index = steps.findIndex((step) => step[0] === status);
  const done = status === "complete";
  const photos = job.photos.filter((photo) => photo.url);

  return (
    <main className="min-h-dvh bg-canvas text-ink">
      <LiveRefresh />
      <div className="mx-auto w-full max-w-md bg-canvas sm:min-h-dvh sm:border-x sm:border-line">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3">
          <Logo className="h-7 w-auto" />
          {db.settings.showSampleChip && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">Sample data</span>}
        </div>
        {!done && status !== "scheduled" && (
          <RouteMap className="h-64 w-full" minutes={job.etaMin} homeLabel="Your home" techLabel={tech?.firstName || "Tech"} />
        )}
        <div className="px-4 py-6">
          <div className="card p-5">
            {done ? (
              <>
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  Completed {job.installedAt ? formatLongDate(job.installedAt.slice(0, 10)) : ""}
                </p>
                <h1 className="mt-2 text-[36px] leading-tight">All done.</h1>
                <p className="mt-1 text-[15px] text-slate">Your new {job.newUnit.toLowerCase()} is installed and tested.</p>
              </>
            ) : (
              <>
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-blue">
                  <span className="relative flex h-2 w-2">
                    {status === "en_route" && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue opacity-60" />}
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-blue" />
                  </span>
                  {status === "en_route" ? "Your technician is on the way" : status === "arrived" ? "Your technician has arrived" : status === "installing" ? "Install in progress" : "Your install is scheduled"}
                </p>
                <h1 className="mt-2 text-[36px] leading-tight">
                  {status === "en_route" ? `${job.etaMin || 10} min away` : status === "installing" ? "Installing" : status === "arrived" ? "On site" : formatLongDate(job.scheduledDate)}
                </h1>
                {status === "en_route" && (
                  <p className="mt-1 text-[15px] text-slate">{job.distanceMi || "A few"} mi · ETA {job.etaTime || "shortly"}</p>
                )}
                {status === "scheduled" && <p className="mt-1 text-[15px] text-slate">Arrival {job.window}</p>}
              </>
            )}

            <ol className="relative mt-6 grid grid-cols-5 text-center text-[10.5px] font-medium text-muted">
              <span className="absolute left-[10%] right-[10%] top-[7px] h-0.5 rounded-full bg-line" aria-hidden />
              <span className="absolute left-[10%] top-[7px] h-0.5 rounded-full bg-blue transition-[width]" style={{ width: `${Math.max(0, index) * 20}%` }} aria-hidden />
              {steps.map((step, stepIndex) => (
                <li key={step[0]} className={`relative ${stepIndex <= index ? "text-ink" : ""}`}>
                  <span className={`mx-auto mb-1.5 block h-4 w-4 rounded-full border-[3px] ${stepIndex < index ? "border-blue bg-blue" : stepIndex === index ? "border-blue bg-white" : "border-line bg-white"}`} />
                  {step[1]}
                </li>
              ))}
            </ol>
          </div>

          {tech && (
            <div className="card mt-3 flex items-center gap-4 p-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-base font-semibold text-white" style={{ background: tech.color }}>{tech.initials}</span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">Your technician</p>
                <p className="mt-0.5 font-semibold">{tech.name}</p>
                <p className="text-sm text-slate">{tech.bio}</p>
                <p className="text-sm text-slate">{tech.van}</p>
              </div>
            </div>
          )}

          {done && (
            <div className="mt-3 space-y-3 text-sm">
              <div className="card p-4">
                <p className="font-semibold">Photos and invoice</p>
                <p className="text-slate">{photos.length} install photos · balance {money(job.balance)}</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {photos.slice(0, 6).map((photo) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={photo.id} src={photo.url} alt={photo.label} className="aspect-square w-full rounded-xl object-cover" />
                  ))}
                </div>
              </div>
              <div className="card p-4">
                <p className="font-semibold">Next: city permit inspection</p>
                <p className="text-slate">{bundle.jurisdiction?.name} permit {bundle.permit?.permitNumber}. We book the inspection and text you the date.</p>
              </div>
              <div className="card p-4">
                <p className="font-semibold">Your new unit</p>
                <p className="text-slate">{job.newUnit}{tech ? ` · installed by ${tech.name}` : ""}{job.serial ? ` · ${job.serial}` : ""}</p>
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {business.phone.startsWith("[") ? (
              <span className="btn-pill btn-pill-ink opacity-80">Call the office</span>
            ) : (
              <a className="btn-pill btn-pill-ink" href={`tel:${business.phone}`}>Call</a>
            )}
            {business.email.startsWith("[") ? (
              <span className="btn-pill btn-pill-outline">Text the office</span>
            ) : (
              <a className="btn-pill btn-pill-outline" href={`mailto:${business.email}`}>Text</a>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-slate">Office phone: {business.phone}</p>
          {job.rescheduleRequest && <p className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-slate shadow-[var(--shadow-card)]">Reschedule request: {job.rescheduleRequest}</p>}
          {!done && <RescheduleForm token={token} />}
          <p className="mt-8 text-center text-xs text-slate">
            <Link href="/" className="underline">Hot Water Experts</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
