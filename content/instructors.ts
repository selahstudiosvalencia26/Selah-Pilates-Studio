// The team, added in the dashboard (Website, Team). The starting point is content/data/team.json; while building, the dashboard's saved
// copy in content/local is read on every request. Server only: do not import this from a client component.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { savedPhoto } from "./photos";
import data from "./data/team.json";
import { BIO_PLACEHOLDER, written } from "./placeholders";

export type Instructor = {
  slug: string;
  name: string;
  role: string | null;
  bio: string | null;
  image: string | null;
  /** CSS object-position of the photo, so the crop keeps the part the owner chose. */
  imagePosition?: string | null;
};

type Saved = { slug: string; name: string; role?: string; bio?: string; published?: boolean };

function all(): Saved[] {
  if (process.env.NODE_ENV !== "production") {
    try {
      return JSON.parse(readFileSync(join(process.cwd(), "content", "local", "team.json"), "utf8")) as Saved[];
    } catch {
      /* no local copy yet: use the committed one */
    }
  }
  return data as Saved[];
}

// A photo added on the Team tab is kept under list-team-<slug>. Photos saved before the Team tab existed were kept under team-<slug>, so
// they still show until a new one is added.
const photoOf = (slug: string) => savedPhoto(`list-team-${slug}`) ?? savedPhoto(`team-${slug}`);

/** The people to show, in the order they were saved. Read when asked, so a change in the dashboard shows after a reload. */
export function instructors(): Instructor[] {
  return all()
    .filter((p) => p.published !== false)
    .map((p) => {
      const photo = photoOf(p.slug);
      return {
        slug: p.slug,
        name: p.name,
        role: p.role?.trim() ? p.role.trim() : null,
        bio: written(p.bio ?? "", BIO_PLACEHOLDER) || null,
        image: photo?.src ?? null,
        imagePosition: photo?.position ?? null,
      };
    });
}
