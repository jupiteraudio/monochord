// The arithmetic of the Monitor: one rhythm in other bodies, and the figures of a vibrating plate. Copied into the page by the build.
import { fold, every } from "./tones.mjs"; import { note } from "./decode.mjs";
const AIR = 343, WATER = 1482, C = 299792458, PLANCK = 4.135667696e-15; // m/s at 20 °C, m/s, m/s, eV s
const len = m => m >= 9.4607e15 ? +(m / 9.4607e15).toPrecision(3) + " light years" : m >= 1000 ? (+(m / 1000).toPrecision(3)).toLocaleString("en") + " km" : m >= 1 ? +m.toPrecision(3) + " m" : m >= .01 ? +(m * 100).toPrecision(3) + " cm" : m >= 1e-3 ? +(m * 1000).toPrecision(3) + " mm" : m >= 1e-6 ? +(m * 1e6).toPrecision(3) + " µm" : +(m * 1e9).toPrecision(3) + " nm";
const oct = k => { const n = Math.abs(k); return k ? `${k > 0 ? "doubled" : "halved"} ${n === 1 ? "once" : n + " times"}` : "as it is"; };
const small = v => { const [a, b] = v.toExponential(2).split("e"); return Math.abs(b) < 3 ? String(+v.toPrecision(3)) : `${+a} × 10^${+b}`; };
export function colour(nm) {
  const w = nm, f = w < 420 ? .35 + .65 * Math.max(0, w - 375) / 45 : w > 700 ? .35 + .65 * Math.max(0, 750 - w) / 50 : 1;
  const [r, g, b] = w < 440 ? [(440 - w) / 65, 0, 1] : w < 490 ? [0, (w - 440) / 50, 1] : w < 510 ? [0, 1, (510 - w) / 20] : w < 580 ? [(w - 510) / 70, 1, 0] : w < 645 ? [1, (645 - w) / 65, 0] : [1, 0, 0];
  return [r, g, b].map(v => Math.round(255 * (Math.min(1, Math.max(0, v)) * f) ** .8));
}
// `how` says what passes over: "carried" by physics, moved by "octaves", or only by "meaning".
export function transduce(f) {
  if (!(f > 0)) return [];
  const s = fold(f, 220), l = fold(f, 3.9972e14), p = fold(f, 2 / 3), v = fold(f, 1.5), nm = C / l.hz * 1e9, n = note(s.hz);
  return [
    { to: "Time", value: f < 1 ? every(f) : `${+(1000 / f).toPrecision(4)} ms`, how: "carried", text: "How long one swing takes." },
    { to: "Air", value: len(AIR / f), how: "carried", text: "Length of the wave as sound in air." },
    { to: "Water", value: len(WATER / f), how: "carried", text: "The same sound in water, more than four times as long." },
    { to: "Radio and light", value: len(C / f), how: "carried", text: "Length of the wave if an electric field swings at this rate." },
    { to: "Smallest portion", value: small(PLANCK * f) + " eV", how: "carried", text: "Energy of one quantum at this rate. Chemistry needs about 1 eV or more." },
    { to: "Note", value: `${n.name}, ${s.hz.toFixed(1)} Hz`, how: "octaves", text: oct(s.octaves), hz: s.hz },
    { to: "Colour", value: `${Math.round(nm)} nm`, how: "octaves", text: oct(l.octaves), rgb: colour(nm) },
    { to: "Pulse", value: `${Math.round(p.hz * 60)} beats a minute`, how: "octaves", text: oct(p.octaves), hz: p.hz },
    { to: "Touch", value: `${v.hz.toFixed(2)} taps a second`, how: "octaves", text: oct(v.octaves), hz: v.hz }
  ];
}
function bessel(n, x) { let s = 0; const N = 64; for (let i = 0; i < N; i++) { const t = Math.PI * (i + .5) / N; s += Math.cos(n * t - x * Math.sin(t)); } return s / N; }
let store = {};
// Shapes a plate can take, with their relative pitch (the lowest is 1). Square: free plate after Chladni and Ritz. Round: a free disc, simplified.
export function modes(shape) {
  if (store[shape]) return store[shape];
  const out = [];
  if (shape === "square") {
    for (let m = 0; m < 15; m++) for (let n = 0; n <= m; n++) {
      if (m + n < 2) continue;
      const a = (x, y) => Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y), b = (x, y) => a(y, x), k = m * m + n * n;
      if (m === n) out.push({ name: `${m},${n}`, k, at: a });
      else { out.push({ name: `${m},${n}`, k, at: (x, y) => (a(x, y) + b(x, y)) / 2 }); out.push({ name: `${m},${n}, crossed`, k: k * 1.03, at: (x, y) => (a(x, y) - b(x, y)) / 2 }); }
    }
  } else for (let n = 0; n < 11; n++) {
    const d = x => bessel(n, x + 1e-3) - bessel(n, x - 1e-3); let found = 0;
    for (let x = .4, last = d(.4); x < 26 && found < 7; x += .1) {
      const now = d(x + .1);
      if (last * now < 0) { let a = x, b = x + .1; for (let i = 0; i < 18; i++) { const c = (a + b) / 2; if (d(a) * d(c) <= 0) b = c; else a = c; } const z = (a + b) / 2; if (!(n === 1 && !found && z < 2)) out.push({ name: `${n} lines, ${found + (n ? 0 : 1)} rings`.replace(/\b1 (line|ring)s/g, "1 $1"), k: z * z, at: (() => { let t; return (x, y) => { t ??= Array.from({ length: 258 }, (_, i) => bessel(n, z * i / 256)); const X = 2 * x - 1, Y = 2 * y - 1, r = Math.hypot(X, Y), i = r * 256 | 0; return r > 1 ? 0 : (t[i] + (t[i + 1] - t[i]) * (r * 256 - i)) * Math.cos(n * Math.atan2(Y, X)); }; })() }); found++; }
      last = now;
    }
  }
  const low = Math.min(...out.map(o => o.k)); for (const o of out) o.k /= low;
  return store[shape] = out.sort((a, b) => a.k - b.k);
}
// Which shapes answer a tone, and how strongly. A plate pushed at a still point of a shape cannot make that shape.
export function answer(shape, f, lowest = 110, push = "middle", q = 28) {
  const [px, py] = push === "middle" ? [.5, .5] : shape === "square" ? [1, .5] : [1, .5];
  const all = modes(shape).map(m => { const fn = m.k * lowest, d = (m.push ??= {})[push] ??= m.at(px, py), re = fn * fn - f * f, im = f * fn / q, s = re * re + im * im; return { m, re: d * re / s * fn * fn, im: -d * im / s * fn * fn }; }).map(x => ({ ...x, size: Math.hypot(x.re, x.im) })).sort((a, b) => b.size - a.size);
  return all.slice(0, 8).filter(x => x.size > all[0].size * .04);
}
