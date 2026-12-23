import { todayInZone } from "@/kit/time";
import CalendarView from "@/systems/booking/CalendarView";
import { readData } from "@/systems/booking/store";

export const dynamic = "force-dynamic";

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ m?: string; d?: string }> }) {
  const { m, d } = await searchParams;
  const { bookings, settings } = await readData();
  const today = todayInZone(settings.zone);
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : today.slice(0, 7);
  return (
    <>
      <CalendarView month={month} today={today} settings={settings} bookings={bookings.filter((b) => b.deletedAt === null)} picked={d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : undefined} />
    </>
  );
}
