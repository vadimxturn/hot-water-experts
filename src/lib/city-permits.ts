import { streetKey } from "./property";

const root = "https://services5.arcgis.com/54falWtcpty3V47Z/arcgis/rest/services/";
type CityRow = { Application: string; Current_Status: string; Status_Date: string; Parcel_No: string; Work_Desc: string };
type Parcel = { APN: string };
export type CityResult = {
  apn: string;
  records: { number: string; status: string; date: string; event: string; heater: boolean }[];
  partial: boolean;
};

async function query<T>(path: string, where: string, fields: string): Promise<T[]> {
  const params = new URLSearchParams({ where, outFields: fields, returnGeometry: "false", resultRecordCount: "100", f: "json" });
  const res = await fetch(root + path + "/query?" + params, {
    cache: "no-store", signal: AbortSignal.timeout(9500),
  });
  if (!res.ok) throw Error("City data unavailable");
  const data = await res.json();
  if (!Array.isArray(data.features) || data.exceededTransferLimit) throw Error("Incomplete response");
  return data.features.map((feature: { attributes: T }) => feature.attributes);
}

export async function cityRecords(input: string, zip: string, number: string): Promise<CityResult> {
  const street = streetKey(input);
  const ref = number.trim().toUpperCase();
  if (!/^\d{1,6} [A-Z0-9][A-Z0-9 '-]{0,76}$/.test(street) || !/^9\d{4}$/.test(zip) || !/^[A-Z0-9-]{0,32}$/.test(ref)) {
    throw Error("Check address, ZIP and permit number");
  }
  const literal = street.replace(/'/g, "''");
  const where = "Address = '" + literal + "' AND ZIP = '" + zip + "' AND " +
    (ref ? "Application = '" + ref + "'" : "UPPER(Work_Desc) LIKE '%WATER HEATER%'");
  const layers = ["Issued_CurrentYear", "Issued_Archive", "Applied_CurrentYear", "Applied_Archive"];
  const [parcels, results] = await Promise.all([
    query<Parcel>("All_Addresses/FeatureServer/2", "FULLADDRESS = '" + literal + "' AND ZIP = " + zip, "APN").catch(() => null),
    Promise.allSettled(layers.map((name) => query<CityRow>("BldgPermit" + name + "/FeatureServer/0", where,
      "Application,Current_Status,Status_Date,Parcel_No,Work_Desc"))),
  ]);
  if (!parcels && results.every((result) => result.status === "rejected")) throw Error("City data unavailable");
  let partial = !parcels;
  const apns = new Set(parcels?.map((p) => p.APN).filter(Boolean));
  const apn = apns.size === 1 ? [...apns][0] : "";
  const unique = new Map<string, CityResult["records"][number]>();
  results.forEach((result, i) => {
    if (result.status === "rejected") { partial = true; return; }
    for (const row of result.value) {
      if (apn && row.Parcel_No && apn.replace(/\D/g,"") !== row.Parcel_No.replace(/\D/g,"")) { partial = true; continue; }
      if (!row.Application || unique.has(row.Application)) continue;
      unique.set(row.Application, { number: row.Application, status: row.Current_Status || "Check portal",
        date: row.Status_Date, event: i < 2 ? "Issued" : "Applied", heater: /water heater/i.test(row.Work_Desc) });
    }
  });
  const records = [...unique.values()].sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
  return { apn, records, partial };
}
