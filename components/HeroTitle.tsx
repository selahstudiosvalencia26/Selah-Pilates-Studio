// The opening slogan, set as a lockup: the first words in the upright heading face, the last two in handwriting underneath, so the
// eye lands on them. It works for any slogan typed in the dashboard; one or two words are simply handwritten.
// Sizes follow the height of the window as well as its width, so the words never crowd a short screen.
export function HeroTitle({ text, light }: { text: string; light: boolean }) {
  const words = text.trim().split(/\s+/);
  const lead = words.slice(0, -2).join(" ");
  const tail = words.slice(-2).join(" ");
  return (
    <h1 className={`intro-rise intro-d1 max-w-4xl ${light ? "text-page [text-shadow:0_2px_24px_rgb(27_42_53/0.55)]" : ""}`}>
      {lead && <span className="block text-balance font-serif text-[clamp(3.25rem,14vw,4.25rem)] leading-[0.98] sm:text-[clamp(2.75rem,min(6vw,11vh),7rem)]">{lead} </span>}
      {/* The left padding indents the handwriting and leaves room for the long tails of its capitals. */}
      <span className="block pl-[0.9em]">
        {/* A hair of outline makes the thin handwriting hold up over a busy photo. */}
        <span className={`relative inline-block text-balance pb-[0.2em] font-script text-[clamp(2.25rem,10.5vw,3.25rem)] leading-[1.45] [-webkit-text-stroke:0.5px_currentColor] sm:text-[clamp(2rem,min(4.1vw,8vh),4.75rem)] ${light ? "text-sand" : ""}`}>
          {tail}
          {/* One quick pen stroke under the handwriting, drawn after the words have risen. */}
          <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className="hero-stroke absolute inset-x-[4%] bottom-0 h-[0.28em] w-[92%] opacity-70">
            <path d="M2 8C40 2 92 11 134 6S190 4 198 7" pathLength={1} vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
      </span>
    </h1>
  );
}
