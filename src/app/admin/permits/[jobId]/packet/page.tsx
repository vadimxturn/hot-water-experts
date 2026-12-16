import { PermitDesk } from "@/components/admin/permit-desk";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@/config/business";
import { Card, Pill, SampleChip } from "@/components/admin/ui";
import { findJob } from "@/lib/queries";
import { getDb } from "@/lib/store";

export default async function PacketPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const db = await getDb();
  const bundle = findJob(db, decodeURIComponent(jobId));
  if (!bundle) notFound();
  const { job, customer, property, jurisdiction, permit } = bundle;
  const panelMissing = job.panel === "";
  const rows = [
    ["Contractor", business.name, "Settings", "Check"],
    ["CSLB license", `${business.license} ${business.licenseClass}`, "Settings", "Check"],
    ["Customer", `${customer.name} · ${customer.phone}`, "Job", "Check"],
    ["Site address", property.address, "Job", "Check"],
    ["APN", property.apn, "County GIS placeholder", "Check"],
    ["Jurisdiction", jurisdiction?.name || "Unknown", "ZIP resolver", jurisdiction ? "Check" : "Missing"],
    ["Scope", job.scopeText || job.summary, "Packet builder", "Check"],
    ["New unit", job.newUnit, "Job", "Check"],
    ["Valuation", job.total ? `$${job.total.toLocaleString("en-US")} from the quote` : "Not entered", "Job", "Check"],
    ["Panel rating", job.panel || "Not entered", "Tech survey", panelMissing || !job.panel ? "Missing" : "Check"],
  ];

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-sans text-xl font-semibold">Permit packet review</h1>
          <p className="text-sm text-[#71717a]">{job.id} · {customer.name} · {job.summary} <SampleChip /></p>
        </div>
      </div>
      <PermitDesk offices={db.jurisdictions.map(({ id, name, portalUrl }) => ({ id, name, portalUrl }))}
        initial={{
          jurisdiction: jurisdiction?.id,
          street: /pending/i.test(property.address) ? "" : property.address.split(",")[0],
          zip: property.zip,
          scope: job.scopeText || job.summary,
          value: job.total ? String(job.total) : "",
          number: permit?.permitNumber === "Pending" ? "" : permit?.permitNumber,
        }}
      />
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.7fr]">
        <Card className="p-0">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#f7f7f8] text-xs text-[#71717a]">
              <tr><th className="px-4 py-2">Field</th><th className="px-4 py-2">Pre-filled value</th><th className="px-4 py-2">Source</th><th className="px-4 py-2">Check</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]} className="border-t border-[#f4f4f5]">
                  <td className="px-4 py-2">{row[0]}</td>
                  <td className="px-4 py-2">{row[1]}</td>
                  <td className="px-4 py-2 text-[#71717a]">{row[2]}</td>
                  <td className="px-4 py-2"><Pill tone={row[3] === "Missing" ? "danger" : "warning"}>{row[3]}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="text-sm font-semibold">Docs checklist</h2>
            <ul className="mt-2 space-y-2 text-sm">
              <li>Confirm CF1R requirements with the agency</li>
              <li>Cut sheet from the unit library</li>
              <li>Scope text from the job</li>
              <li>License file: {business.license}</li>
              <li>Customer authorization: sample, not a real signature</li>
            </ul>
          </Card>
          <Card>
            <h2 className="text-sm font-semibold">Submit in the portal</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-[#3f3f46]">
              <li>Open {jurisdiction?.portal || "the portal"} in your own logged-in browser.</li>
              <li>Copy the checked fields. The helper stops before the declaration, Submit, and Pay.</li>
              <li>You review, tick the certification, submit, and pay with the company card.</li>
              <li>Record the permit number and status in the tracker after filing.</li>
            </ol>
            {panelMissing && <p className="mt-3 text-xs text-amber-800">Panel rating is blank. Fix it before a heat pump permit, or the portal field stays empty.</p>}
          </Card>
        </div>
      </div>
      <p className="mt-4 text-sm"><Link href={`/admin/permits/job/${job.id}`} className="text-blue">Back to the tracker</Link></p>
    </div>
  );
}
