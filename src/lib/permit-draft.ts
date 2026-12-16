export const cityForm = "https://www.cityofsacramento.gov/content/dam/portal/cdd/Building/Forms/CDD-0200_Application-for-Building-Permit_Part-I.pdf";
export type DraftFields = {
  street: string; zip: string; apn: string; scope: string; value: string;
  company: string; license: string; phone: string; email: string; owner: string;
};

export async function makeDraft(template: ArrayBuffer, fields: DraftFields) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(template);
  const form = doc.getForm();
  const apn = fields.apn.replace(/\D/g, "");
  // The city form has three APN boxes (3, 4, 3). Never discard a non-zero unit suffix.
  if (!/^\d{10}(0000)?$/.test(apn)) throw Error("Check parcel suffix");
  const address = fields.street.trim() + ", Sacramento, CA " + fields.zip;
  const values: Record<string, string> = {
    Address: address, Text16: address, Text18: address,
    Text21: apn.slice(0, 3), Text22: apn.slice(3, 7), Text20: apn.slice(7, 10),
    // The city PDF's owner field has this internal name despite its printed label.
    "Parcel Number APN": fields.owner, "Company Name": fields.company,
    License_2: fields.license, Email_3: fields.email, Phone_3: fields.phone,
    Text15: fields.scope, "VALUE include ALL labor  materials": fields.value,
  };
  for (const [key, value] of Object.entries(values)) {
    if (value.trim()) form.getTextField(key).setText(value.trim());
  }
  form.getTextField("Text15").setFontSize(10);
  return doc.save();
}
