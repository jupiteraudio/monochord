// A room as an instrument: how long it rings, which tones it favours, and how a clap runs through its floor plan.
// Simplified physics. An empty room, sound spread evenly, tables of materials from a public database.
export const BANDS = [125, 250, 500, 1000, 2000, 4000];
export const MATERIAL = {
  plaster: ["Plaster or brick, hard", [.02, .02, .03, .03, .04, .05]], lime: ["Rough lime wash", [.02, .03, .04, .05, .04, .03]], stone: ["Limestone", [.02, .02, .03, .04, .05, .05]],
  wood: ["Wood lining on a frame", [.27, .23, .22, .15, .1, .07]], ply: ["Thin plywood panel", [.42, .21, .1, .08, .06, .06]], boards: ["Wooden boards", [.18, .12, .1, .09, .08, .07]], tiles: ["Tiles", [.01, .01, .01, .02, .02, .02]], lino: ["Linoleum or cork on concrete", [.02, .03, .03, .03, .03, .02]],
  carpet: ["Thick carpet", [.1, .4, .62, .7, .63, .88]], curtain: ["Heavy cotton curtain, draped", [.3, .45, .65, .56, .59, .71]], clay: ["Sound-absorbing plaster", [.17, .36, .66, .65, .62, .68]], panel: ["Fabric panel with rock wool", [.46, .93, 1, 1, 1, 1]], perforated: ["Perforated wood over mineral wool", [.41, .67, .58, .59, .68, .35]], glass: ["Double glazing", [.15, .05, .03, .03, .02, .02]]
};
// How long a room may ring, in seconds, for a volume in cubic metres. 0.06 (speech) and 0.07 (music) times the cube root of the volume is a teaching rule. The two others are choices made for this almanac.
export const USE = { live: ["Live, talk and rest", () => .4, "choice"], voice: ["Record a voice", V => .06 * Math.cbrt(V), "rule"], music: ["Listen closely to music", V => .07 * Math.cbrt(V), "rule"], chant: ["Chant, a room that answers", () => 1.2, "choice"] };
export function ring({ size: [a, b, h], floor, ceiling, walls, cover = "panel", covered = 0 }) {
  const V = a * b * h, W = 2 * h * (a + b), S = 2 * a * b + W, soft = Math.min(Math.max(covered, 0), W);
  return BANDS.map((_, i) => { const A = a * b * (MATERIAL[floor][1][i] + MATERIAL[ceiling][1][i]) + (W - soft) * MATERIAL[walls][1][i] + soft * MATERIAL[cover][1][i], m = Math.min(A / S, .99); return .161 * V / (-S * Math.log(1 - m)); });
}
const middle = t => (t[2] + t[3]) / 2;
export function softWall(room, use) {
  const [a, b, h] = room.size, want = USE[use][1](a * b * h), W = 2 * h * (a + b), at = x => middle(ring({ ...room, covered: x })), bare = at(0), full = at(W);
  if (bare <= want) return { want, covered: 0, share: 0, state: bare < want * .8 ? "dry" : "fits", time: bare };
  if (full > want) return { want, covered: W, share: 1, state: "never", time: full };
  let lo = 0, hi = W; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; at(m) > want ? lo = m : hi = m; } return { want, covered: hi, share: hi / W, state: "cover", time: at(hi) };
}
// Floor plans inside a square of side 1. True means air.
export const PLAN = {
  square: ["Square", (x, y) => x > .1 && x < .9 && y > .1 && y < .9], oblong: ["Oblong, 1 : 1.28", (x, y) => x > .06 && x < .94 && y > .156 && y < .844],
  splayed: ["Splayed walls", (x, y) => { const t = (x - .07) / .86; return t > 0 && t < 1 && y > .27 - .14 * t && y < .7 + .2 * t; }],
  circle: ["Circle", (x, y) => Math.hypot(x - .5, y - .5) < .45], ellipse: ["Ellipse", (x, y) => Math.hypot((x - .5) / .47, (y - .5) / .36) < 1],
  waves: ["Waving walls", (x, y) => { const a = Math.atan2(y - .5, x - .5); return Math.hypot(x - .5, y - .5) < .37 + .035 * Math.sin(3 * a + 1) + .03 * Math.sin(7 * a) + .02 * Math.cos(11 * a + 2); }]
};
// Waves on a grid, walls that swallow a share of the sound. One step of the standard scheme for two dimensions.
export function plan(shape, n = 128, absorb = .1) {
  const air = new Uint8Array(n * n), nb = new Uint8Array(n * n), r = Math.sqrt(1 - absorb), beta = (1 - r) / (1 + r); let cells = 0;
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (PLAN[shape][1]((x + .5) / n, (y + .5) / n)) { air[y * n + x] = 1; cells++; }
  for (let i = n; i < n * n - n; i++) if (air[i]) nb[i] = air[i - 1] + air[i + 1] + air[i - n] + air[i + n];
  return { n, air, nb, beta, cells, p: new Float32Array(n * n), q: new Float32Array(n * n), sum: new Float32Array(n * n), t: 0 };
}
export function clap(m, x, y, width = .02) { const { n } = m; let s = 0; for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) if (m.air[j * n + i]) { const v = Math.exp(-(((i + .5) / n - x) ** 2 + ((j + .5) / n - y) ** 2) / 2 / width ** 2); m.p[j * n + i] += v; m.q[j * n + i] += v; s += v; } return s; }
export function step(m, listen = false) {
  const { n, air, nb, beta, p, q } = m, L = Math.SQRT1_2;
  for (let i = n; i < n * n - n; i++) if (air[i]) { const k = nb[i], g = L * (4 - k) * beta / 2; q[i] = ((2 - .5 * k) * p[i] + .5 * (air[i - 1] * p[i - 1] + air[i + 1] * p[i + 1] + air[i - n] * p[i - n] + air[i + n] * p[i + n]) - (1 - g) * q[i]) / (1 + g); if (listen) m.sum[i] += q[i] * q[i]; }
  m.p = q; m.q = p; m.t++;
}
// How unevenly a plan spreads a clap: the loudest places (top 1%) against the average, after the first crossings.
export function crowding(shape, x = .36, y = .42, absorb = .1) { const m = plan(shape, 96, absorb); clap(m, x, y, .025); for (let i = 0; i < 900; i++) step(m, i > 250); const v = [...m.sum].filter((_, i) => m.air[i]).sort((a, b) => b - a), k = Math.ceil(v.length / 100); return v.slice(0, k).reduce((a, b) => a + b) / k / (v.reduce((a, b) => a + b) / v.length); }
