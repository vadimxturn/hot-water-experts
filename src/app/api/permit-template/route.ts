import { createHash } from "node:crypto";

export async function GET() {
  try {
    const res = await fetch("https://www.cityofsacramento.gov/content/dam/portal/cdd/Building/Forms/CDD-0200_Application-for-Building-Permit_Part-I.pdf", {
      signal: AbortSignal.timeout(15000), next: { revalidate: 86400 },
    });
    if (res.ok) {
      const bytes = await res.arrayBuffer();
      // Refuse unknown revisions until the form field mappings have been reviewed.
      if (createHash("sha256").update(new Uint8Array(bytes)).digest("hex") === "682094d3673e700edd58677808a4302bcb0b9be59a4f337616dbeb40d4304d83") {
        return new Response(bytes, { headers: { "Content-Type": "application/pdf", "Cache-Control": "public, max-age=3600" } });
      }
    }
  } catch { /* Offer the city's original form instead. */ }
  return new Response("Check the current city form.", {status: 503});
}
