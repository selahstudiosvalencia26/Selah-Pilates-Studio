import { site } from "@/content/site";

// The opening: the studio's name writes itself on navy, then the curtain lifts off the home page. It is plain CSS (globals.css), so
// it starts with the very first picture on screen and ends by itself even if nothing else has loaded. It plays once per visit.
export function Splash() {
  const [name, ...rest] = site.name.split(" ");
  return (
    <div aria-hidden="true" className="splash">
      <span className="splash-name font-script">{name}</span>
      <span className="splash-sub">{rest.join(" ")}</span>
    </div>
  );
}
