import { redirect } from "next/navigation";
import { readData } from "@/systems/booking/store";
import ClassesWithTimes from "./ClassesWithTimes";
import PublishNote from "@/systems/content/PublishNote";
import { SaveGroup } from "@/systems/content/SaveGroup";
import { readClasses } from "@/systems/content/store";

export const dynamic = "force-dynamic";

// The studio's classes: names, notes and prices. Their photos are on the Website page. They live with Bookings (decided 2026-11-25) and are no longer a Website tab.
// The screen itself still comes from the website editor, which knows how to save them to the website.
export default async function BookingClassListPage() {
  const [{ settings }, classes] = await Promise.all([readData(), readClasses()]);
  if (settings.mode !== "classes") redirect("/booking");
  return (
    <SaveGroup>
      {process.env.NODE_ENV === "production" && <PublishNote />}
      <ClassesWithTimes classes={classes} timetable={settings.timetable} />
    </SaveGroup>
  );
}
