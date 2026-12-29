import { databaseOn, readDocument } from "@/kit/database";

// The studio's Facebook and Instagram, for the emails that say "message us". They are the ones saved on the Website page
// (Site information), so they are typed once. Only a plain https link is used, and nothing is made up: no link saved, none shown.
export type SocialLinks = { facebook: string; instagram: string };
const none: SocialLinks = { facebook: "", instagram: "" };
const clean = (v: unknown) => (typeof v === "string" && /^https:\/\/\S{1,480}$/.test(v.trim()) ? v.trim() : "");

export async function readSocialLinks(): Promise<SocialLinks> {
  try {
    if (!databaseOn()) return none;
    const site = (await readDocument("site.json")) as { facebook?: unknown; instagram?: unknown } | null;
    return site ? { facebook: clean(site.facebook), instagram: clean(site.instagram) } : none;
  } catch {
    return none;
  }
}
