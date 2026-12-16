"use client";

import { useState } from "react";
import { ArrowUpRight, Download, Landmark, Search } from "lucide-react";
import { checkCityPermits } from "@/server/actions";
import type { CityResult } from "@/lib/city-permits";
import { cityForm, makeDraft, type DraftFields } from "@/lib/permit-draft";

type Office = { id: string; name: string; portalUrl: string };
type Props = { offices: Office[]; initial?: Partial<DraftFields> & { jurisdiction?: string; number?: string } };
const minor = "https://www.cityofsacramento.gov/community-development/building/permit-services/minor-permits";
const field = "mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal text-ink focus:outline-blue";
const secondary = "office-btn office-btn-secondary gap-2";
const primary = "office-btn office-btn-primary gap-2";

export function PermitDesk({ offices, initial = {} }: Props) {
  const [office, setOffice] = useState(initial.jurisdiction || "sac-city");
  const city = office === "sac-city";
  const selected = offices.find((row) => row.id === office);
  const portal = city ? "https://aca-prod.accela.com/sacramento/Default.aspx" : selected?.portalUrl;
  const [data, setData] = useState<DraftFields>({
    street: initial.street || "", zip: initial.zip || "", apn: initial.apn || "", owner: "",
    scope: initial.scope || "", value: initial.value || "", company: "", license: "", phone: "", email: "",
  });
  const [reference, setReference] = useState(initial.number || "");
  const [result, setResult] = useState<CityResult>();
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const ready = /^\d+\s+.+/.test(data.street.trim()) && /^9\d{4}$/.test(data.zip);
  const validParcel = /^\d{10}(0000)?$/.test(data.apn.replace(/[ -]/g, ""));
  const canDraft = ready && confirmed && validParcel && data.scope.trim().length >= 10 &&
    /^\d+(\.\d{1,2})?$/.test(data.value) && Number(data.value) > 0;
  function change(key: keyof DraftFields, value: string) {
    const moved = key === "street" || key === "zip";
    if (moved) { setResult(undefined); setReference(""); }
    setData({ ...data, ...(moved ? { apn: "" } : {}), [key]: value });
    setConfirmed(false);
    setNotice("");
  }
  async function lookup() {
    setBusy("lookup"); setNotice(""); setResult(undefined); setConfirmed(false);
    try {
      const found = await checkCityPermits(data.street, data.zip, reference);
      setResult(found);
      if (found.apn) setData({ ...data, apn: found.apn });
    } catch { setNotice("Lookup unavailable. Check the street, ZIP and record number or use the official portal."); }
    finally { setBusy(""); }
  }
  async function download() {
    if (!city || !canDraft) return;
    setBusy("pdf"); setNotice("");
    try {
      const res = await fetch("/api/permit-template");
      if (!res.ok) throw Error();
      const bytes = await makeDraft(await res.arrayBuffer(), data);
      const link = document.createElement("a");
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      link.href = url; link.download = "Sacramento-CDD-0200-DRAFT.pdf";
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
      setNotice("Draft downloaded. Review all four pages and complete the required declarations before filing.");
    } catch { setNotice("Could not fill this revision. Use the blank city application and check all fields manually."); }
    finally { setBusy(""); }
  }
  function input(key: keyof DraftFields, text: string, hint = "", max = 65) {
    return <label className="block min-w-0 text-xs font-medium">{text}
      <input className={field} value={data[key]} placeholder={hint} maxLength={max} autoComplete="off"
        onChange={(e) => change(key, e.target.value)} />
    </label>;
  }
  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-line bg-white text-sm shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b203c] p-5 text-white">
        <div><h2 className="flex items-center gap-2 text-lg font-semibold"><Landmark size={21} /> Instant permit prep</h2>
          <p className="mt-1 text-xs text-blue-100">Check records and prepare a draft. Filing and payment happen in the official portal.</p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">Office review required</span>
      </div>
      <fieldset disabled={!!busy} className="min-w-0 space-y-4 p-5">
        <div className="grid items-end gap-3 md:grid-cols-[1.1fr_1.5fr_7rem]">
          <label className="text-xs font-medium">Permit office
            <select className={field} value={office} onChange={(e) => {
              setOffice(e.target.value); setResult(undefined); setConfirmed(false); setNotice(""); setData({...data,apn:""}); setReference("");
            }}>
              {offices.map(({id,name}) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          {input("street","Street address","House number and street")}
          {input("zip","ZIP code","95814",5)}
        </div>
        <p className="text-xs text-slate">Confirm the permitting boundary with the agency. Mailing city and ZIP alone can be misleading. Changes here apply only to this draft.</p>
        {city ? <>
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-1 text-xs font-medium">Application or permit number (optional)
              <input className={field} maxLength={32} placeholder="Leave blank for water heater history" value={reference}
                onChange={(e) => {setReference(e.target.value); setResult(undefined); setNotice("");}} />
            </label>
            <button type="button" className={primary} disabled={!ready || !!busy} onClick={lookup}>
              <Search size={15} /> {busy === "lookup" ? "Checking city…" : "Check city records"}
            </button>
          </div>
          <p className="text-xs text-slate">Sends the street, ZIP and optional record number to Sacramento’s public datasets. Updates can lag. Verify current status in the portal.</p>
          {result && <div className="rounded-xl bg-[#f3f7ff] p-4" role="status">
            <p className="font-semibold">{result.apn ? "City parcel match · " + result.apn : "No unique parcel match. Verify the APN manually."}</p>
            {result.partial && <p className="mt-1 text-amber-800">Partial results. Some records could not be checked.</p>}
            {!result.records.length && <p className="mt-1 text-xs">No matching records returned. Check the portal before starting a new application.</p>}
            <ul className="max-h-64 divide-y divide-blue-100 overflow-auto">
              {result.records.map((row) => <li key={row.number} className="flex flex-wrap justify-between gap-2 py-2 text-xs">
                <strong>{row.number} · {row.heater ? "Water heater" : "Check scope"}</strong>
                <span>{row.event} {row.date} · {row.status}</span>
              </li>)}
            </ul>
          </div>}
          <details className="rounded-xl border border-line p-4" open={Boolean(result?.apn)}>
            <summary className="cursor-pointer font-semibold">Prepare city application · CDD-0200</summary>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {input("apn","Assessor parcel number","000-0000-000-0000")}
              {input("value","Labor and materials ($)","Total valuation")}
              {input("owner","Property owner","Verify ownership first")}
              {input("company","Licensed contractor","Company name")}
              {input("license","Contractor license","License number",18)}
              {input("phone","Contractor phone","",20)}
              {input("email","Contractor email")}
            </div>
            <label className="mt-3 block text-xs font-medium">Description of work
              <textarea value={data.scope} maxLength={250} onChange={(e) => change("scope",e.target.value)}
                className="mt-1 block min-h-20 w-full rounded-lg border border-line p-3 text-sm font-normal"
                placeholder="Describe the existing and proposed equipment, location and any changes." />
            </label>
            <p className="mt-2 text-xs text-slate">Include the site, APN, valuation and scope. Verify contractor and owner details separately. Use the blank form for nonzero parcel suffixes or special cases.</p>
            <label className="my-4 flex items-start gap-2">
              <input type="checkbox" className="mt-1" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              I checked the city jurisdiction, parcel, job details and valuation.
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={!canDraft || !!busy} onClick={download}><Download size={15} />{busy === "pdf" ? "Preparing…" : "Download unsigned draft"}</button>
              <a className="text-blue-deep underline" href={cityForm} target="_blank" rel="noreferrer">Blank city application</a>
            </div>
          </details>
        </> : <p className="rounded-xl bg-mist p-4">Automatic record checks and PDF drafts currently cover the City of Sacramento. Use the selected office’s portal for this property.</p>}
        {notice && <p role="status" className="text-sm text-graphite">{notice}</p>}
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          {portal && <a href={portal} target="_blank" rel="noreferrer" className={secondary}>Open {city ? "Sacramento Accela" : "agency portal"} <ArrowUpRight size={15} /></a>}
          {city && <a href={minor} target="_blank" rel="noreferrer" className="text-xs font-medium text-blue-deep">City minor permit instructions</a>}
        </div>
      </fieldset>
    </section>
  );
}
