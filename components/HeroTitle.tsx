// The opening slogan, set as a lockup: the first words in the upright heading face, the last two in handwriting underneath, so the
// eye lands on them. It works for any slogan typed in the dashboard; one or two words are simply handwritten.
export function HeroTitle({ text, light }: { text: string; light: boolean }) {
  const words = text.trim().split(/\s+/);
  const lead = words.slice(0, -2).join(" ");
  const tail = words.slice(-2).join(" ");
  return (
    <h1 className={`intro-rise intro-d1 max-w-4xl ${light ? "text-page [text-shadow:0_2px_24px_rgb(27_42_53/0.55)]" : ""}`}>
      {lead && <span className="block text-balance font-serif text-[clamp(3.25rem,14vw,4.25rem)] leading-[0.98] sm:text-[clamp(4rem,6vw,7rem)]">{lead} </span>}
      {/* The left padding indents the handwriting and leaves room for the long tails of its capitals. */}
      <span className={`block text-balance pl-[0.9em] font-script text-[clamp(2.25rem,10.5vw,3.25rem)] leading-[1.55] sm:text-[clamp(2.75rem,4.1vw,4.75rem)] ${light ? "text-sand" : ""}`}>{tail}</span>
    </h1>
  );
}
