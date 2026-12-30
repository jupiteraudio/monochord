// The physics of the experiments in the Monitor, without any drawing. Copied into the page by the build.
import { colour } from "./transduce.mjs";
// Light of hydrogen, from level n down to level 2 (Balmer) or any other pair. Vacuum wavelength in nanometres.
export const RYDBERG = 10967758.34; // per metre, for hydrogen
export const line = (n, to = 2) => 1e9 / (RYDBERG * (1 / to ** 2 - 1 / n ** 2));
export const lines = (from = 3, last = 9) => Array.from({ length: last - from + 1 }, (_, i) => { const n = from + i, nm = line(n); return { n, nm, rgb: nm > 380 ? colour(nm) : null }; });
const fact = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
function laguerre(k, a, x) { let p = 1, q = 1 + a - x; if (!k) return p; for (let i = 1; i < k; i++) [p, q] = [q, ((2 * i + 1 + a - x) * q - (i + a) * p) / (i + 1)]; return q; }
function legendre(l, x) { let p = 1, q = x; if (!l) return p; for (let i = 1; i < l; i++) [p, q] = [q, ((2 * i + 1) * x * q - i * p) / (i + 1)]; return q; }
// Chance of finding the electron of hydrogen at distance r (in Bohr radii), at an angle whose cosine is c. m = 0.
export function cloud(n, l, r, c) {
  const p = 2 * r / n, R = Math.sqrt((2 / n) ** 3 * fact(n - l - 1) / (2 * n * fact(n + l))) * Math.exp(-p / 2) * p ** l * laguerre(n - l - 1, 2 * l + 1, p);
  return (R * Math.sqrt((2 * l + 1) / (4 * Math.PI)) * legendre(l, c)) ** 2;
}
// How strongly a body answers a push of rhythm f, when its own rhythm is 1. q is how long it rings.
export const swing = (f, q) => 1 / Math.hypot(1 - f * f, f / q);
// Euclid's game: cut the largest squares from a rectangle, then from what is left. Golden = one square each time.
export function squares(ratio, most = 24) {
  const out = [], counts = []; let x = 0, y = 0, w = ratio, h = 1, turn = 0;
  while (out.length < most && w > 1e-4 && h > 1e-4) {
    const wide = w >= h, s = Math.min(w, h), k = Math.min(most - out.length, Math.floor(Math.max(w, h) / s + 1e-9)); if (!k) break; counts.push(k);
    for (let i = 0; i < k; i++) { const far = turn % 4 > 1; if (wide) { out.push([far ? x + w - s : x, y, s]); if (!far) x += s; w -= s; } else { out.push([x, far ? y + h - s : y, s]); if (!far) y += s; h -= s; } }
    turn++;
  }
  return { squares: out, counts };
}
// Tone of two bodies spiralling into each other, seen from far away. t = seconds before they meet, mass = chirp mass in suns.
export const chirp = (t, mass) => (5 / (256 * t)) ** .375 * (mass * 4.925491e-6) ** -.625 / Math.PI;
// Waves from n sides at once. n = 3, 4 and 6 repeat for ever; 5, 7 and 8 never do.
export function weave(n, x, y) { let s = 0; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; s += Math.cos(x * Math.cos(a) + y * Math.sin(a)); } return s / n; }
// Two sources in step: strength of the wave at a point. k = turns of the wave per unit of length.
export const ripple = (x, y, gap, k) => { const a = Math.hypot(x, y - gap / 2), b = Math.hypot(x, y + gap / 2); return Math.abs(Math.cos(Math.PI * k * (a - b))); };
// Orbital periods in days. Venus, Earth: sidereal. Moons of Jupiter. TRAPPIST-1 b to g.
export const ORBITS = {
  venus: { name: "Venus and Earth", days: [224.701, 365.256], names: ["Venus", "Earth"], turns: 8 },
  mars: { name: "Earth and Mars", days: [365.256, 686.98], names: ["Earth", "Mars"], turns: 16 },
  io: { name: "Io and Ganymede", days: [1.769, 7.155], names: ["Io", "Ganymede"], turns: 4 },
  europa: { name: "Io and Europa", days: [1.769, 3.551], names: ["Io", "Europa"], turns: 4 },
  bc: { name: "TRAPPIST-1 b and c", days: [1.5109, 2.4218], names: ["b", "c"], turns: 5 },
  ef: { name: "TRAPPIST-1 e and f", days: [6.0996, 9.2067], names: ["e", "f"], turns: 4 }
};
// Kepler's third law: the size of an orbit follows from its period.
export const size = days => days ** (2 / 3);
// Two substances that feed on each other (Gray and Scott). One step on an n by n field that joins at its edges.
export function react(U, V, n, feed, kill) {
  const u = U.slice(), v = V.slice();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, a = y * n + (x + 1) % n, b = y * n + (x + n - 1) % n, c = (y + 1) % n * n + x, d = (y + n - 1) % n * n + x, r = u[i] * v[i] * v[i];
    U[i] = u[i] + .16 * (u[a] + u[b] + u[c] + u[d] - 4 * u[i]) - r + feed * (1 - u[i]);
    V[i] = v[i] + .08 * (v[a] + v[b] + v[c] + v[d] - 4 * v[i]) + r - (feed + kill) * v[i];
  }
}
// Take a third away, or add a third where that would leave the octave. The old rule for pipes in China and strings in Greece. Lengths as parts of the first.
export function thirds(steps) { const out = [1]; let x = 1; for (let i = 0; i < steps; i++) { x = x * 2 / 3 < .5 ? x * 4 / 3 : x * 2 / 3; out.push(x); } return out; }
// Three ways of tuning: by fifths alone, by small whole numbers, by equal steps.
export const TUNED = {
  minor: { name: "Minor third", just: [6, 5], fifths: 32 / 27, steps: 3 }, major: { name: "Major third", just: [5, 4], fifths: 81 / 64, steps: 4 },
  fourth: { name: "Fourth", just: [4, 3], fifths: 4 / 3, steps: 5 }, fifth: { name: "Fifth", just: [3, 2], fifths: 3 / 2, steps: 7 }, sixth: { name: "Major sixth", just: [5, 3], fifths: 27 / 16, steps: 9 }, octave: { name: "Octave", just: [2, 1], fifths: 2, steps: 12 }
};
export const tuned = (k, way) => { const t = TUNED[k]; return way == "fifths" ? t.fifths : way == "equal" ? 2 ** (t.steps / 12) : t.just[0] / t.just[1]; };
// Beats a second between the overtones that should meet.
export const beats = (k, way, low) => Math.abs(TUNED[k].just[1] * low * tuned(k, way) - TUNED[k].just[0] * low);
// The squares of the planets in Agrippa's order. The odd ones follow one rule, the even ones are given.
const EVENSQ = { 4: "4 14 15 1 9 7 6 12 5 11 10 8 16 2 3 13", 6: "6 32 3 34 35 1 7 11 27 28 8 30 19 14 16 15 23 24 18 20 22 21 17 13 25 29 10 9 26 12 36 5 33 4 2 31", 8: "8 58 59 5 4 62 63 1 49 15 14 52 53 11 10 56 41 23 22 44 45 19 18 48 32 34 35 29 28 38 39 25 40 26 27 37 36 30 31 33 17 47 46 20 21 43 42 24 9 55 54 12 13 51 50 16 64 2 3 61 60 6 7 57" };
export function magic(n) {
  const m = Array.from({ length: n }, () => Array(n).fill(0)); if (EVENSQ[n]) { EVENSQ[n].split(" ").forEach((v, i) => m[i / n | 0][i % n] = +v); return m; }
  let r = (n + 1) / 2, c = (n - 1) / 2; for (let k = 1; k <= n * n; k++) { m[r][c] = k; const a = (r + 1) % n, b = (c + 1) % n; if (m[a][b]) r = (r + 2) % n; else { r = a; c = b; } } return m;
}
export const WEEK = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"], DAYS = ["Saturday", "Thursday", "Tuesday", "Sunday", "Friday", "Wednesday", "Monday"];
// Give each hour to the next planet. Which planet opens each new day?
export const openers = hours => { const out = [0]; for (let d = 1; d < 7; d++) out.push(d * hours % 7); return out; };
// Three sheets that let light through in one direction only. Angles in degrees from the first. Ideal sheets, light without direction.
export const sheets = (b, c) => { const k = x => Math.cos(x * Math.PI / 180) ** 2; return [.5, .5 * k(b), .5 * k(b) * k(c - b)]; };
// Guessing: the chance of each number of hits in n tries, one in two.
export function luck(n) { const out = []; let l = -n * Math.LN2; for (let k = 0; k <= n; k++) { out.push(Math.exp(l)); l += Math.log((n - k) / (k + 1)); } return out; }
export const atLeast = (n, h) => luck(n).slice(h).reduce((a, b) => a + b, 0);
// The five regular solids: corners, edges, and the partner whose corners sit over the faces.
const PHI5 = (1 + 5 ** .5) / 2, SGN = [1, -1], TURN3 = l => l.flatMap(([x, y, z]) => [[x, y, z], [y, z, x], [z, x, y]]);
const CORNERS = {
  tetra: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], anti: [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]],
  cube: SGN.flatMap(x => SGN.flatMap(y => SGN.map(z => [x, y, z]))), octa: TURN3(SGN.map(x => [x, 0, 0])),
  icosa: TURN3(SGN.flatMap(a => SGN.map(b => [a, 0, b * PHI5]))), dodeca: [...SGN.flatMap(x => SGN.flatMap(y => SGN.map(z => [x, y, z]))), ...TURN3(SGN.flatMap(a => SGN.map(b => [0, a / PHI5, b * PHI5])))]
};
export const SOLIDS = { tetra: ["Tetrahedron", "anti", 4, "fire"], cube: ["Cube", "octa", 6, "earth"], octa: ["Octahedron", "cube", 8, "air"], dodeca: ["Dodecahedron", "icosa", 12, "the whole"], icosa: ["Icosahedron", "dodeca", 20, "water"] };
export function solid(k) { const p = CORNERS[k].map(v => { const l = Math.hypot(...v); return v.map(x => x / l); }), e = [], d = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])); let s = 9; for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) s = Math.min(s, d(p[i], p[j])); for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) if (d(p[i], p[j]) < s + 1e-6) e.push([i, j]); return { p, e }; }
// A speed and the length of the way give the slowest rhythm.
export const round = (speed, way) => speed / way;
// The field of a small magnet far away: ten times as far, a thousand times weaker. Known strength at a known distance, in the same units.
export const faint = (r, strength, at) => strength * (at / r) ** 3;
// Hydrogen in a magnetic field: turns a second for a field in microtesla.
export const larmor = field => 42.577 * field;
// Swings of some molecules, in waves per centimetre. light: can heat light take hold of it?
export const MOLECULES = {
  bend: { name: "Carbon dioxide, bending", wn: 667, light: true }, sym: { name: "Carbon dioxide, both sides out", wn: 1337, light: false }, anti: { name: "Carbon dioxide, side to side", wn: 2349, light: true },
  hbend: { name: "Water, bending", wn: 1595, light: true }, hsym: { name: "Water, both arms out", wn: 3657, light: true }, n2: { name: "Nitrogen", wn: 2330, light: false }
};
export const perSecond = wn => wn * 29979245800;
// A struck body: what is left of the swing after n turns, when it rings with quality q.
export const left = (turns, q) => Math.exp(-Math.PI * turns / q);
// A weak wave under a threshold, helped by noise. Returns how well the crossings follow the wave: 0 not at all, 1 fully.
export function helped(noise, steps = 4000, seed = 7) {
  let s = seed, spare = 0; const r = () => ((s = s * 16807 % 2147483647) / 2147483647), out = []; let up = 0, down = 0;
  for (let i = 0; i < steps; i++) { const w = .6 * Math.sin(2 * Math.PI * i / 100), n = noise * Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()), on = w + n > 1; out.push([w, w + n, on]); if (on) w > 0 ? up++ : down++; }
  return { out, score: (up - down) / (steps / 2) };
}
// Shell of a virus: h steps on a honeycomb, a turn, k steps more.
export const shell = (h, k) => h * h + h * k + k * k;
// Overtones of the stretching swing of water, measured in millionths of a millimetre, with their number.
export const WATERTONES = [[4, 742], [5, 605], [6, 514], [7, 449]];
// Some things and their length in metres.
export const SIZES = [["an atom", 1e-10], ["a sheet of the cell's skin", 5e-9], ["a small virus", 3e-8], ["a magnet in a bacterium", 7e-8], ["the smallest bacterium", 2e-7], ["a gut bacterium", 2e-6], ["a yeast cell", 5e-6], ["a hair, across", 8e-5], ["a grain of sand", 5e-4], ["the largest bacterium", 2e-2], ["a hand", .19], ["a person", 1.7], ["a room", 5]];
// A free rhythm, nudged once a turn. Gives the speed it ends up with: r is its own speed, push runs from 0 to 1.
export function nudged(r, push, n = 900) {
  let t = .1; const go = k => { while (k--) t += r - push / 2 / Math.PI * Math.sin(2 * Math.PI * t); };
  go(200); const a = t; go(n); return (t - a) / n;
}
// How wide the door of the ratio p to q stands open.
export function door(p, q, push) {
  const side = s => { let lo = p / q - .35, hi = p / q + .35; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, w = nudged(m, push); if (s < 0 ? w < p / q - 1e-3 : w <= p / q + 1e-3) lo = m; else hi = m; } return (lo + hi) / 2; };
  return side(1) - side(-1);
}
// Chance that at least one of n numbers, folded by octaves, lies within c cents of one of m equal notes.
export const foldLuck = (n, c, m = 12) => 1 - (1 - Math.min(1, 2 * c * m / 1200)) ** n;
