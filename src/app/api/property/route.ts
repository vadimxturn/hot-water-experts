import { NextRequest, NextResponse } from "next/server";
import { latestPermit, streetKey, type HomeFacts, type Permit } from "@/lib/property";

const root = "https://services5.arcgis.com/54falWtcpty3V47Z/arcgis/rest/services/";
const limits = new Map<string, { until: number; count: number }>();

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function query<T>(layer: string, where: string, outFields: string, count: number) {
  const params = new URLSearchParams({ where, outFields, returnGeometry: "false", resultRecordCount: String(count), f: "json" });
  const res = await fetch(root + layer + "/query?" + params, { cache: "no-store", signal: AbortSignal.timeout(6500) });
  if (!res.ok) throw Error("Unavailable");
  const data = await res.json();
  if (!Array.isArray(data.features) || (count > 6 && data.exceededTransferLimit)) throw Error("Incomplete");
  return data.features.map((item: { attributes: T }) => item.attributes) as T[];
}

async function property(street: string, zip: string, city: string): Promise<HomeFacts> {
  const key = process.env.RENTCAST_API_KEY;
  if (!key || !city) return {};
  const params = new URLSearchParams({ address: [street, city, "CA", zip].join(", ") });
  const res = await fetch("https://api.rentcast.io/v1/properties?" + params, {
    cache: "no-store", signal: AbortSignal.timeout(6500), headers: { "X-Api-Key": key },
  });
  if (res.status === 404) return {};
  if (!res.ok) throw Error("Unavailable");
  const data = await res.json();
  if (!Array.isArray(data) || data.length !== 1) return {};
  const row = data[0];
  if (row.state !== "CA" || row.zipCode !== zip || streetKey(row.addressLine1 || "") !== street || row.addressLine2) return {};
  const numeric = (value: unknown) => typeof value === "number" && value > 0 ? value : undefined;
  return {
    source: "RentCast", yearBuilt: numeric(row.yearBuilt), squareFeet: numeric(row.squareFootage),
    bedrooms: numeric(row.bedrooms), bathrooms: numeric(row.bathrooms),
    propertyType: typeof row.propertyType === "string" ? row.propertyType.slice(0, 60) : undefined,
  };
}

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({}, 415);
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  for (const [k, entry] of limits) if (entry.until <= now) limits.delete(k);
  const quota = limits.get(ip) || { until: now + 60000, count: 0 };
  if (++quota.count > 45 || limits.size > 5000) return reply({}, 429);
  limits.set(ip, quota);
  const input = await request.json().catch(() => null);
  if (typeof input?.street !== "string" || input.street.length > 90) return reply({}, 400);
  const street = streetKey(input.street);
  if (!/^\d{1,6} [A-Z0-9][A-Z0-9 '-]{0,75}$/.test(street)) return reply({}, 400);
  const literal = street.replace(/'/g, "''");
  const zip = typeof input.zip === "string" ? input.zip : "";
  const city = typeof input.city === "string" ? input.city.trim() : "";
  if (input.suggest === true) {
    if (street.length < 5) return reply({ suggestions: [] });
    try {
      const rows = await query<{FULLADDRESS: string; CITY: string; ZIP: number}>("All_Addresses/FeatureServer/2",
        "FULLADDRESS LIKE '" + literal + "%'" + (/^\d{5}$/.test(zip) ? " AND ZIP = " + zip : ""), "FULLADDRESS,CITY,ZIP", 6);
      return reply({ suggestions: rows.filter((r) => r.ZIP && r.CITY).map((r) => ({street:r.FULLADDRESS, city:r.CITY, zip:String(r.ZIP)})) });
    } catch { return reply({ suggestions: [] }); }
  }
  if (!/^9\d{4}$/.test(zip) || !/^[a-zA-Z .'-]{2,50}$/.test(city)) return reply({}, 400);
  const cityLookup = city.toLowerCase() === "sacramento";
  const permits = (period: string) => cityLookup ? query<Permit>("BldgPermitIssued_" + period + "/FeatureServer/0",
    "Address = '" + literal + "' AND ZIP = '" + zip + "' AND UPPER(Work_Desc) LIKE '%WATER HEATER%'",
    "Status_Date,Current_Status,Work_Desc", 50) : Promise.resolve([]);
  const [recent, archive, house] = await Promise.allSettled([permits("CurrentYear"), permits("Archive"), property(street, zip, city)]);
  const facts = house.status === "fulfilled" ? house.value : {};
  const incomplete = recent.status === "rejected" || archive.status === "rejected" || house.status === "rejected";
  if (recent.status === "fulfilled" && archive.status === "fulfilled") {
    Object.assign(facts, latestPermit([...recent.value, ...archive.value]));
  }
  return reply({ facts, incomplete, matched: Boolean(facts.permitDate || facts.source),
    canSave: Boolean(process.env.DATABASE_URL && process.env.DEMO_PASSWORD) });
}
