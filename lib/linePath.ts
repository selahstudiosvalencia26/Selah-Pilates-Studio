// The shape of the home page line, worked out in real pixels: it sways from one side to the other, with a loop on every other
// sweep, from the top of the space to the bottom. Each sweep leaves and arrives pointing straight down, so they join smoothly.
const SWEEP = 760; // about how tall one sway is

export function linePath(width: number, height: number): string {
  const sweeps = Math.max(1, Math.round(height / SWEEP));
  const tall = height / sweeps;
  const left = width * 0.07;
  const right = width * 0.93;
  const r = Math.min(95, width * 0.11); // size of a loop
  const n = (v: number) => Math.round(v);
  const parts = [`M ${n(left)} 0`];
  for (let i = 0; i < sweeps; i++) {
    const from = i % 2 === 0 ? left : right;
    const to = i % 2 === 0 ? right : left;
    const side = Math.sign(to - from);
    const top = i * tall;
    const end = top + tall;
    if (i % 2 === 0) {
      parts.push(`C ${n(from)} ${n(top + tall * 0.55)} ${n(to)} ${n(top + tall * 0.45)} ${n(to)} ${n(end)}`);
      continue;
    }
    const x = width / 2;
    const y = top + tall / 2;
    parts.push(
      `C ${n(from)} ${n(top + tall * 0.35)} ${n(x - side * width * 0.22)} ${n(y)} ${n(x)} ${n(y)}`,
      `C ${n(x + side * r * 1.6)} ${n(y)} ${n(x + side * r * 1.4)} ${n(y - r * 1.6)} ${n(x)} ${n(y - r * 1.5)}`,
      `C ${n(x - side * r * 1.4)} ${n(y - r * 1.4)} ${n(x - side * r * 0.4)} ${n(y + r * 0.2)} ${n(x + side * r * 1.2)} ${n(y + r * 0.6)}`,
      `C ${n(x + side * (r * 1.2 + width * 0.16))} ${n(y + r * 0.9)} ${n(to)} ${n(top + tall * 0.65)} ${n(to)} ${n(end)}`,
    );
  }
  return parts.join(" ");
}
