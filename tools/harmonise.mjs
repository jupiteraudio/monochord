// The harmoniser: takes measures of any kind and moves them, as little as possible, into one family of ratios.
// Arithmetic only. What a ratio means is the business of the almanac, not of this file.
import { squares } from "./simulate.mjs";
export const FAMILY = {
  consonant: { name: "Whole-number ratios", period: 2, steps: [1, 4 / 3, 3 / 2], concept: "tetractys", why: "Octave 2:1, fifth 3:2 and fourth 4:3, the ratios of the first four numbers. As tones they blend." },
  golden: { name: "Golden ratio", period: (1 + Math.sqrt(5)) / 2, steps: [1], concept: "golden-ratio", why: "The steps between the measures are golden. In one step, the smaller is to the larger as the larger is to both together." },
  root2: { name: "Root two", period: Math.SQRT2, steps: [1], concept: "square", why: "Side and diagonal of a square. A sheet in this ratio, cut in half, keeps its shape." },
  root3: { name: "Root three", period: Math.sqrt(3), steps: [1], concept: "vesica-piscis", why: "Width and height of the lens between two circles, and the triangle inside it." }
};
const nearestStep = (x, t, F) => { const L = Math.log(F.period); let best = null; F.steps.forEach((s, j) => { const o = Math.log(s), k = Math.round((x - t - o) / L), r = x - t - o - k * L; if (!best || Math.abs(r) < Math.abs(best.r)) best = { r, k, j }; }); return best; };
// Least squares on the logarithms. When nothing is locked, the product of all measures (a volume, for three) stays the same.
export function harmonise(values, family, lock = -1) {
  const F = FAMILY[family]; if (!F) throw new Error(`Unknown family: ${family}`);
  if (values.length < 2 || values.some(v => !(v > 0) || !isFinite(v))) throw new Error("Give two or more measures above zero.");
  const x = values.map(Math.log), L = Math.log(F.period), tries = lock >= 0 ? F.steps.map(s => x[lock] - Math.log(s)) : Array.from({ length: 1200 }, (_, i) => i * L / 1200);
  let best = null;
  for (let t of tries) {
    let m = x.map(v => nearestStep(v, t, F));
    if (lock < 0) { const d = m.reduce((s, q) => s + q.r, 0) / m.length; t += d; m = m.map(q => ({ ...q, r: q.r - d })); }
    const cost = m.reduce((s, q) => s + q.r * q.r, 0); if (!best || cost < best.cost - 1e-12) best = { t, m, cost };
  }
  const out = best.m.map(q => Math.exp(best.t) * F.steps[q.j] * F.period ** q.k), low = out.indexOf(Math.min(...out));
  return { family, values, tuned: out, change: out.map((v, i) => v / values[i] - 1), ratios: out.map((_, i) => ratioName(best.m[i], best.m[low], family)), most: Math.max(...out.map((v, i) => Math.abs(v / values[i] - 1))) };
}
function ratioName(a, b, family) {
  const k = a.k - b.k; if (family !== "consonant") { const s = { golden: "φ", root2: "√2", root3: "√3" }[family]; return k === 0 ? "1" : k === 1 ? s : family === "golden" ? `φ^${k}` : k % 2 ? `${FAMILY[family].period ** (k - 1) + .5 | 0}${s}` : `${FAMILY[family].period ** k + .5 | 0}`; }
  const N = [[1, 1], [4, 3], [3, 2]], p = N[a.j][0] * N[b.j][1] * 2 ** Math.max(k, 0), q = N[a.j][1] * N[b.j][0] * 2 ** Math.max(-k, 0), g = (m, n) => n ? g(n, m % n) : m, d = g(p, q); return `${p / d}:${q / d}`;
}
export const families = (values, lock = -1) => Object.keys(FAMILY).map(f => harmonise(values, f, lock)).sort((a, b) => a.most - b.most);
// Standing waves of the air in a box with hard walls. Sizes in metres, answer in hertz.
export function roomModes([a, b, c], top, speed = 343) {
  const f = []; for (let i = 0; i * speed / 2 / a <= top; i++) for (let j = 0; j * speed / 2 / b <= top; j++) for (let k = 0; k * speed / 2 / c <= top; k++) { const h = speed / 2 * Math.hypot(i / a, j / b, k / c); if (h && h <= top) f.push(h); } return f.sort((x, y) => x - y);
}
// How evenly the lowest tones of a room are spread. 0 would be perfectly even. The expected number of tones is Weyl's count for a box.
export function unevenness(d, count = 30, speed = 343) {
  const [a, b, c] = d, V = a * b * c, S = 2 * (a * b + b * c + a * c), E = 4 * (a + b + c), N = f => 4 * Math.PI * V / 3 * (f / speed) ** 3 + Math.PI * S / 4 * (f / speed) ** 2 + E / 8 * f / speed;
  let top = speed * Math.cbrt(3 * count / (4 * Math.PI * V)) * 1.05, m = roomModes(d, top, speed); while (m.length < count) m = roomModes(d, top *= 1.15, speed);
  const u = m.slice(0, count).map(N); return Math.sqrt(u.slice(1).reduce((s, v, i) => s + (v - u[i] - 1) ** 2, 0) / (count - 1));
}
// Looks for the box nearby with the most even low tones. The volume stays the same.
export function evenRoom(d, limit = .1) {
  const was = unevenness(d), n = 24, V = d[0] * d[1] * d[2]; let best = { tuned: [...d], now: was };
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const a = d[0] * (1 + limit * i / n), b = d[1] * (1 + limit * j / n), c = V / a / b; if (Math.abs(c / d[2] - 1) > limit + 1e-9) continue; const s = unevenness([a, b, c]); if (s < best.now) best = { tuned: [a, b, c], now: s }; }
  return { ...best, was, values: d, change: best.tuned.map((v, i) => v / d[i] - 1) };
}
// Two bodies of the same shape and material: twice the size gives half the tone. Weight goes with the cube.
export const toTone = (values, now, want) => { const s = now / want; return { values, tuned: values.map(v => v * s), scale: s, weight: s ** 3, change: values.map(() => s - 1) }; };
// The four readings of the quadrivium: one set of measures as number, as form, as sound and as cycles.
export const INTERVAL = [[0, "unison"], [112, "semitone"], [204, "whole tone"], [316, "minor third"], [386, "major third"], [498, "fourth"], [590, "tritone"], [702, "fifth"], [814, "minor sixth"], [884, "major sixth"], [996, "minor seventh"], [1088, "major seventh"], [1200, "octave"]];
const asWhole = (v, most = 24, near = 1e-6) => { for (let q = 1; q <= most; q++) if (Math.abs(v * q - Math.round(v * q)) < near * q && v * q > .5) return [Math.round(v * q), q]; return null; };
export function quadrivium(values) {
  const low = Math.min(...values), top = Math.max(...values), gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b, W = values.map(v => asWhole(v / low));
  let whole = null, meet = null; if (W.every(Boolean)) { const q = W.map(w => w[1]).reduce(lcm), n = W.map(w => w[0] * q / w[1]), g = n.reduce(gcd); whole = n.map(x => x / g); const u = low / whole[values.indexOf(low)]; meet = { after: u * whole.reduce(lcm), turns: whole.map(x => whole.reduce(lcm) / x) }; }
  const s = [...values].sort((a, b) => b - a), faces = s.slice(0, -1).map((v, i) => ({ sides: [v, s[i + 1]], squares: squares(v / s[i + 1]).counts.slice(0, 8), ends: !!asWhole(v / s[i + 1]) }));
  const sound = values.map(v => { const c = 1200 * Math.log2(top / v), o = Math.floor((c + 14) / 1200), r = c - o * 1200, n = INTERVAL.reduce((a, b) => Math.abs(b[0] - r) < Math.abs(a[0] - r) ? b : a); return { cents: c, octaves: o, name: n[1], off: r - n[0] }; });
  return { number: { whole, parts: values.map(v => v / low) }, form: faces, sound, cycles: meet };
}
if (globalThis.process?.argv?.[1]?.endsWith("harmonise.mjs")) {
  const v = process.argv.slice(2).filter(a => +a > 0).map(Number);
  if (v.length < 2) console.log("node tools/harmonise.mjs 120 75 40"); else for (const r of families(v)) console.log(`${FAMILY[r.family].name.padEnd(20)} ${r.tuned.map(x => +x.toPrecision(5)).join(" x ")}   ${r.ratios.join(", ")}   largest change ${(100 * r.most).toFixed(1)}%`);
}
