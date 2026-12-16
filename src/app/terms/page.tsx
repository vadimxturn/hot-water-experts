import { SiteHeader } from "@/components/landing/site-header";
import { business } from "@/config/business";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="min-h-dvh bg-[#f4f7fb] px-2 pt-2 pb-16 sm:pt-4">
      <SiteHeader />
      <main className="mx-auto mt-8 max-w-3xl rounded-3xl border border-line bg-white p-6 text-ink shadow-sm sm:mt-14 sm:p-10">
      <h1 className="text-4xl">Terms</h1>
      <p className="mt-4 text-sm text-danger">Placeholder pending legal review. Do not treat this page as finished terms.</p>
      <div className="mt-6 space-y-5 leading-7 text-graphite">
        <p>Estimates on this site are ranges from the current price book. {business.warranty}</p>
        <p>{business.depositPolicy} A no-show can forfeit the deposit. If an on-site check changes the price and you decline the work, the deposit is refunded.</p>
        <p>Permits are pulled for the jurisdiction that matches the address. License shown on the site: {business.license} {business.licenseClass}.</p>
        <p>Service area wording: {business.serviceArea}. {business.serviceAreaAssumption}</p>
        <p>Office: {business.hours}. {business.hoursNote}</p>
      </div>
      </main>
    </div>
  );
}
