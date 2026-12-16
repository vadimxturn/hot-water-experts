export type HomeFacts = {
  yearBuilt?: number;
  squareFeet?: number;
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  permitDate?: string;
  gallons?: number;
  heater?: string;
  location?: string;
  source?: "RentCast";
};

export type Match = { street: string; city: string; zip: string };
export type Lookup = { facts: HomeFacts; incomplete: boolean; matched: boolean; canSave: boolean };
export type Permit = { Status_Date: string; Current_Status: string; Work_Desc: string };

const suffixes: Record<string, string> = {
  STREET: "ST", ROAD: "RD", DRIVE: "DR", AVENUE: "AVE", COURT: "CT", LANE: "LN",
  BOULEVARD: "BLVD", PLACE: "PL", CIRCLE: "CIR", TERRACE: "TER", PARKWAY: "PKWY",
  HIGHWAY: "HWY", NORTH: "N", WEST: "W", SOUTH: "S", EAST: "E",
};

export function streetKey(value: string) {
  return value.toUpperCase().replace(/\./g, "").trim().split(/\s+/)
    .map((word) => suffixes[word] || word).join(" ");
}

export function latestPermit(records: Permit[]): HomeFacts {
  const dated = records.flatMap(({ Current_Status, Status_Date, Work_Desc }) => {
    const match = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(Status_Date);
    if (!match || !/^finaled$/i.test(Current_Status) || !/\bwater heater\b/i.test(Work_Desc)) return [];
    return [{ date: match[3] + "-" + match[1] + "-" + match[2], text: Work_Desc.toLowerCase() }];
  }).sort((a, b) => b.date.localeCompare(a.date));
  if (!dated.length) return {};
  const { date, text } = dated[0];
  const facts: HomeFacts = { permitDate: date };
  // A permit may concern another unit, repairs or a conversion. Do not infer equipment in those cases.
  if (dated[1]?.date === date || /\b(?:adu|units?|apt|duplex|repair|relocate|convert|conversion|solar|propane|remove|demolish)\b/.test(text)) return facts;
  const types = [
    [/\bheat pump (?:hybrid )?water heater/, "heat_pump"],
    [/\btankless(?: gas)? water heater/, "tankless"],
    [/\bgas(?: tank)? water heater/, "gas_tank"],
    [/\belectric(?: tank)? water heater/, "electric_tank"],
  ] as const;
  const options = types.filter(([rx]) => rx.test(text));
  if (/\btankless(?: gas)? water heater/.test(text) && !/\b(?:electric|heat pump|tank to|from tank)\b/.test(text)) {
    facts.heater = "tankless";
  } else if (options.length === 1 && !/\btankless\b/.test(text) && !(/\bgas\b/.test(text) && /\b(?:electric|heat pump)\b/.test(text))) {
    facts.heater = options[0][1];
  }
  const sizes = new Set(Array.from(text.matchAll(/\b(\d{2,3})[ -]*gal(?:lon)?s?\.?\s+(?:(?:natural|gas|electric|tank|heat|pump|hybrid) )*water heater/g), (m) => Number(m[1])));
  if (sizes.size === 1 && !text.includes("tankless")) facts.gallons = [...sizes][0];
  const locations = ["garage", "closet", "attic", "outside"].filter((name) => new RegExp("\\b" + name + "\\b").test(text));
  if (locations.length === 1 && text.length < 400) facts.location = locations[0];
  return facts;
}
