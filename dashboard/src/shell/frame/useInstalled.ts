import { useSyncExternalStore } from "react";

// Is the dashboard open from the home screen (as an installed app) rather than in a browser tab? The menu row then says "Phone alerts"
// instead of "Install app". Reads the screen's own answer; the server always says no, then the phone corrects it.
const QUERY = "(display-mode: standalone)";

const subscribe = (onChange: () => void) => {
  const q = window.matchMedia(QUERY);
  q.addEventListener("change", onChange);
  return () => q.removeEventListener("change", onChange);
};
const now = () => window.matchMedia(QUERY).matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const useInstalled = (): boolean => useSyncExternalStore(subscribe, now, () => false);
