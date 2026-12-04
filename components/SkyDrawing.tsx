// A small line drawing of the sky at the time of a class: sunrise, high sun, sunset or moon.
// It draws itself again when the card is under the pointer (see .sky in globals.css).
const SKIES = {
  morning: ["M12 66H108", "M38 66a22 22 0 0 1 44 0", "M60 32V22", "M34 43l-7-7", "M86 43l7-7"],
  midday: ["M60 26a19 19 0 1 1-.1 0", "M60 16V8", "M60 74v8", "M31 45H23", "M89 45h8"],
  evening: ["M12 60H108", "M40 60a20 20 0 0 1 40 0", "M34 69H86", "M48 78H72"],
  night: ["M66 22a25 25 0 1 0 25 36a20 20 0 0 1-25-36", "M30 28v8M26 32h8"],
};

export function SkyDrawing({ hour, className = "" }: { hour: number; className?: string }) {
  const sky = hour < 11 ? "morning" : hour < 15 ? "midday" : hour < 18 ? "evening" : "night";
  return (
    <svg aria-hidden="true" viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" className={`sky pointer-events-none ${className}`}>
      {SKIES[sky].map((d, i) => (
        <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 90}ms` }} />
      ))}
    </svg>
  );
}
