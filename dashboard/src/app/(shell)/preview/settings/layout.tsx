import { notFound } from "next/navigation";
import { isOwnerNow } from "@/kit/session";
import PageHeader from "@/shell/frame/PageHeader";
import SystemTabs from "@/shell/frame/SystemTabs";

// Settings is one place with tabs along the top: how it looks, the order of the menu, email, and phone alerts.
const SETTINGS_SECTIONS = [
  { title: "Branding", href: "/preview/settings" },
  { title: "Menu", href: "/preview/settings/menu" },
  { title: "Email", href: "/preview/settings/email" },
  { title: "Alerts", href: "/preview/settings/alerts" },
];

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  if (!(await isOwnerNow())) notFound();
  return (
    <>
      <PageHeader title="Settings" description="How your dashboard looks, the order of its menu, your email, and alerts on your phone." />
      <SystemTabs name="Settings" sections={SETTINGS_SECTIONS} />
      {children}
    </>
  );
}
