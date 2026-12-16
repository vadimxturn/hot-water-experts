import { Funnel } from "@/components/funnel/funnel";
import { bookingDays } from "@/lib/availability";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "Instant estimate" };

export default async function EstimatePage({ searchParams }: {
  searchParams: Promise<{ date?: string; time?: string; issue?: string }>;
}) {
  const db = await getDb();
  const { date, time, issue } = await searchParams;
  return (
    <Funnel
      priceBook={db.settings.priceBook}
      confirmedOnSite={db.settings.priceConfirmedOnSite}
      deposit={db.settings.depositAmount}
      initialDate={date}
      initialTime={time}
      initialIssue={issue}
      days={bookingDays(db)}
    />
  );
}
