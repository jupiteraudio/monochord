// Arithmetic of the frequency page. Copied into the page by the build, like decode.mjs.
const UNITS = [[1e18, "EHz"], [1e15, "PHz"], [1e12, "THz"], [1e9, "GHz"], [1e6, "MHz"], [1e3, "kHz"], [1, "Hz"], [1e-3, "mHz"], [1e-6, "µHz"], [1e-9, "nHz"], [1e-12, "pHz"], [1e-15, "fHz"], [1e-18, "aHz"]];
export function hertz(f) { const [k, u] = UNITS.find(x => f >= x[0] * .99999) || UNITS.at(-1); return +(f / k).toPrecision(4) + " " + u; }
export function every(f) {
  if (f >= 1) return "";
  const s = 1 / f, y = 31556926, [k, u] = [[1e9 * y, "billion years"], [1e6 * y, "million years"], [y, "years"], [86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]].find(x => s >= x[0] * .99) || [1, "seconds"];
  const n = +(s / k).toPrecision(3); return `once in ${n} ${n === 1 ? u.replace(/s$/, "") : u}`;
}
// Doubling or halving keeps the note. Bring any frequency into the octave that starts at `low`.
export function fold(f, low = 128) { const k = -Math.floor(Math.log2(f / low)); return { hz: f * 2 ** k, octaves: k }; }
// Distance between two notes in cents, octaves ignored: 0 is the same note, 600 the farthest.
export function apart(a, b) { const c = 1200 * Math.log2(a / b), m = ((c % 1200) + 1200) % 1200; return m > 600 ? m - 1200 : m; }
