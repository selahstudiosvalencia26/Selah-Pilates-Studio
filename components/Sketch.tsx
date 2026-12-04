// A quiet line drawing behind the words on a card. It draws itself again when the card is under the pointer (see .sketch in
// globals.css). Shapes are drawn in a 120 by 90 box.
export function Sketch({ paths, className = "" }: { paths: readonly string[]; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" className={`sketch pointer-events-none ${className}`}>
      {paths.map((d, i) => (
        <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 90}ms` }} />
      ))}
    </svg>
  );
}
