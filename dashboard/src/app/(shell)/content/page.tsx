import PageForm from "@/systems/content/PageForm";
import { SaveGroup } from "@/systems/content/SaveGroup";
import { classSlot } from "@/systems/content/site/slots";
import { readClasses, readPage, readPhotos } from "@/systems/content/store";

export const dynamic = "force-dynamic";

// The Home page: the words and the photos of each part of it, in the order of the page. One Save for all of it.
export default async function HomePageEditor() {
  const [words, photos, classes] = await Promise.all([readPage("home"), readPhotos(), readClasses().catch(() => [])]);
  return (
    <SaveGroup>
      <PageForm kind="home" initial={words} saved={photos} classPlaces={classes.map(classSlot)} />
    </SaveGroup>
  );
}
