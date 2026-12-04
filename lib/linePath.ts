// The shape of the home page line, worked out in real pixels: one smooth sway from side to side, from the top of the space to the
// bottom. Each sweep leaves and arrives pointing straight down, so they join without a corner. No loops: parts of them showed
// from behind photos and looked broken.
const SWEEP = 1700; // about how tall one sway is: long and slow, so it stays in the background

export function linePath(width: number, height: number): string {
  const sweeps = Math.max(1, Math.round(height / SWEEP));
  const tall = height / sweeps;
  const left = width * 0.07;
  const right = width * 0.93;
  const n = (v: number) => Math.round(v);
  const parts = [`M ${n(left)} 0`];
  for (let i = 0; i < sweeps; i++) {
    const from = i % 2 === 0 ? left : right;
    const to = i % 2 === 0 ? right : left;
    const top = i * tall;
    parts.push(`C ${n(from)} ${n(top + tall * 0.55)} ${n(to)} ${n(top + tall * 0.45)} ${n(to)} ${n(top + tall)}`);
  }
  return parts.join(" ");
}
