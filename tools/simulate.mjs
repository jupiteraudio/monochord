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
// The deepest tone of each element, in electronvolts: symbol, name, energy. K alpha X-rays from XrayDB; hydrogen and helium have only their first ultraviolet line.
export const ELEMENTS = "H,Hydrogen,10.199|He,Helium,21.218|Li,Lithium,54.3|Be,Beryllium,108.5|B,Boron,183.3|C,Carbon,277.0|N,Nitrogen,392.4|O,Oxygen,524.9|F,Fluorine,676.8|Ne,Neon,848.6|Na,Sodium,1040.3|Mg,Magnesium,1253.79|Al,Aluminium,1486.5|Si,Silicon,1739.8|P,Phosphorus,2010.5|S,Sulphur,2309.5|Cl,Chlorine,2622.0|Ar,Argon,2957.5|K,Potassium,3313.8|Ca,Calcium,3692.3|Sc,Scandium,4093.3|Ti,Titanium,4512.2|V,Vanadium,4952.9|Cr,Chromium,5414.9|Mn,Manganese,5900.3|Fe,Iron,6405.2|Co,Cobalt,6930.9|Ni,Nickel,7480.3|Cu,Copper,8046.3|Zn,Zinc,8637.2|Ga,Gallium,9250.6|Ge,Germanium,9886.0|As,Arsenic,10543.4|Se,Selenium,11224.1|Br,Bromine,11924.0|Kr,Krypton,12647.6|Rb,Rubidium,13396.0|Sr,Strontium,14165.0|Y,Yttrium,14958.0|Zr,Zirconium,15775.0|Nb,Niobium,16615.0|Mo,Molybdenum,17480.0|Tc,Technetium,18367.0|Ru,Ruthenium,19279.0|Rh,Rhodium,20216.0|Pd,Palladium,21177.0|Ag,Silver,22163.0|Cd,Cadmium,23173.0|In,Indium,24210.0|Sn,Tin,25271.0|Sb,Antimony,26359.0|Te,Tellurium,27473.0|I,Iodine,28612.0|Xe,Xenon,29775.0|Cs,Caesium,30973.0|Ba,Barium,32194.0|La,Lanthanum,33442.0|Ce,Cerium,34720.0|Pr,Praseodymium,36027.0|Nd,Neodymium,37361.0|Pm,Promethium,38725.0|Sm,Samarium,40118.0|Eu,Europium,41542.0|Gd,Gadolinium,42996.0|Tb,Terbium,44482.0|Dy,Dysprosium,45999.0|Ho,Holmium,47547.0|Er,Erbium,49128.0|Tm,Thulium,50742.0|Yb,Ytterbium,52388.0|Lu,Lutetium,54070.0|Hf,Hafnium,55790.0|Ta,Tantalum,57535.0|W,Tungsten,59318.0|Re,Rhenium,61141.0|Os,Osmium,63000.0|Ir,Iridium,64896.0|Pt,Platinum,66831.0|Au,Gold,68806.0|Hg,Mercury,70818.0|Tl,Thallium,72872.0|Pb,Lead,74970.0|Bi,Bismuth,77107.0|Po,Polonium,79291.0|At,Astatine,81516.0|Rn,Radon,83785.0|Fr,Francium,86106.0|Ra,Radium,88478.0|Ac,Actinium,90884.0|Th,Thorium,93351.0|Pa,Protactinium,95868.0|U,Uranium,98440.0|Np,Neptunium,101059.0|Pu,Plutonium,103734.0|Am,Americium,106472.0|Cm,Curium,109271.0|Bk,Berkelium,112121.0|Cf,Californium,115032.0".split("|").map(s => { const [symbol, name, ev] = s.split(","); return { symbol, name, ev: +ev }; });
// Moseley: three quarters of 13.6, times the square of the place less one.
export const moseley = z => 13.6057 * .75 * (z - 1) ** 2;
// Where an element stands in the long table: column 1 to 18, row 1 to 9 (8 and 9 for the two long rows below).
export function seat(z) {
  if (z < 3) return [z === 1 ? 1 : 18, 1];
  for (const [a, row] of [[3, 2], [11, 3]]) if (z < a + 8) return [z < a + 2 ? z - a + 1 : z - a + 11, row];
  for (const [a, row] of [[19, 4], [37, 5]]) if (z < a + 18) return [z - a + 1, row];
  for (const [a, row] of [[55, 6], [87, 7]]) if (z < a + 32) return z < a + 2 ? [z - a + 1, row] : z < a + 17 ? [z - a + 1, row + 2] : [z - a - 13, row];
}
// The end of a series over its n-th step: a square over the square less one.
export const overLimit = n => n * n / (n * n - 1);
// Up to eight strong visible lines of each neutral element, in millionths of a millimetre, from the NIST handbook.
export const LIGHTS = "H:383.5,388.9,397.0,410.2,434.0,486.1,656.3|He:388.9,402.6,447.1,501.6,587.6,667.8,706.5,728.1|Li:413.3,460.3,497.2,610.4,670.8|Be:381.3,457.3,698.3,720.9|B:|C:538.0,601.3|N:496.4,575.2,648.3,742.4,744.2,746.8|O:394.7,615.8,645.6,700.2,725.4|F:624.0,685.6,690.2,703.7,712.8,720.2,731.1,739.9|Ne:585.2,640.2,692.9,702.4,703.2,717.4,724.5,748.9|Na:497.9,498.3,568.3,568.8,589.0,589.6,615.4,616.1|Mg:383.2,383.8,435.2,457.1,516.7,517.3,518.4,571.1|Al:394.4,396.2,669.6|Si:390.6,568.4,570.8,703.5,728.9,740.6,741.6,742.3|P:619.9|S:469.4,675.7|Cl:725.7,741.4|Ar:415.9,420.1,696.5,706.7,714.7,727.3,737.2,738.4|K:404.4,404.7,578.2,580.2,581.2,583.2,691.1,693.9|Ca:422.7,643.9,646.3,650.0,671.8,714.8,720.2,732.6|Sc:390.7,391.2,393.3,399.7,402.0,402.4,405.5,408.2|Ti:395.8,398.2,399.0,399.9,430.6,453.3,498.2,499.1|V:411.2,411.5,413.2,437.9,438.5,439.0,439.5,440.9|Cr:396.4,425.4,427.5,429.0,434.5,435.2,520.5,520.8|Mn:380.7,382.4,383.4,401.8,403.1,403.4,404.1,405.6|Fe:382.0,382.4,385.6,386.0,388.6,404.6,438.4,516.7|Co:384.5,387.3,389.4,399.5,412.1|Ni:380.7,385.8|Cu:406.3,465.1,510.6,515.3,521.8,529.3,570.0,578.2|Zn:468.0,472.2,481.1,636.2|Ga:403.3,417.2,639.7,641.3|Ge:|As:|Se:473.1,473.9,474.2,706.2|Br:447.8,614.9,635.1,654.5,656.0,658.2,663.2,668.2|Kr:427.4,432.0,437.6,445.4,446.4,450.2,557.0,587.1|Rb:420.2,421.6,572.4,607.1,620.6,629.8,728.0,740.8|Sr:460.7,496.2,525.7,548.1,640.8,650.4,687.8,707.0|Y:404.8,407.7,410.2,412.8,414.3,416.8,464.4,467.5|Zr:383.6,386.4,389.0,407.3,408.1,422.8,423.9,468.8|Nb:405.9,408.0,410.1,412.4,414.0,415.3,416.4,416.8|Mo:386.4,390.3,414.4,418.8,441.2,550.6,553.3,557.0|Tc:403.2,409.6,411.5,416.6,423.8,426.2,429.7,485.4|Ru:392.6,408.1,414.4,420.0,421.2,429.8,437.2,455.5|Rh:382.2,382.8,385.7,393.4,395.9,413.5,421.1,437.5|Pd:389.4,421.3|Ag:381.1,405.5,421.3,487.4,520.9,546.5,547.2,566.7|Cd:467.8,480.0,508.6,609.9,643.8,734.6|In:410.2,451.1,571.0,572.8|Sn:380.1,452.5,563.2,605.5,606.9,615.0,615.4|Sb:|Te:|I:511.9,662.0,740.2,746.9|Xe:473.4,480.7,483.0,491.7,492.3,631.8,688.2,712.0|Cs:387.6,455.5,621.3,672.3,697.3,698.3,722.9,728.0|Ba:553.5,599.7,611.1,649.9,652.7,659.5,706.0,728.0|La:517.7,521.2,523.4,545.5,550.1,579.1,625.0,639.4|Ce:516.1,522.3,524.6,560.1,567.0,569.9,571.9,594.1|Pr:469.6,473.7,494.0,495.1,502.7,504.6,508.7,513.3|Nd:462.2,463.4,464.1,465.0,468.3,488.4,492.5,495.5|Pm:475.9,476.3,479.9,486.1,499.7,505.8,512.7,514.6|Sm:429.7,433.6,447.1,471.6,472.8,476.0,484.2,488.4|Eu:459.4,462.7,466.2,521.5,535.8,583.1,596.7,601.8|Gd:405.4,405.8,407.9,417.6,419.1,422.6,432.7,434.6|Tb:383.0,390.1,403.2,406.2,431.9,432.6,433.8,435.7|Dy:404.6,416.8,418.7,419.5,421.2,421.8,422.1,422.5|Ho:404.1,405.4,410.4,410.9,412.7,416.3,417.3,422.7|Er:386.3,389.3,393.7,394.4,397.4,400.8,408.8,415.1|Tm:388.3,388.7,391.6,409.4,410.6,418.8,420.4,436.0|Yb:398.8,409.0,414.9,443.9,457.6,493.6,555.6,680.0|Lu:384.1,405.4,412.5,451.9,465.8,500.1,513.5,600.5|Hf:380.0,382.1,384.9,390.0,417.4,459.9,713.2,723.7|Ta:406.1,406.8,420.6,451.1,457.4,468.2,515.7,648.5|W:381.7,383.5,386.8,400.9,407.4,426.9,429.5,430.2|Re:413.6,414.4,422.1,422.7,451.3,488.9,527.1,527.6|Os:396.4,406.7,411.2,413.6,417.3,421.2,426.1,442.0|Ir:380.0,397.6,426.8,431.1|Pt:381.9,390.1,392.3,396.6,411.9,416.5,444.3,684.3|Au:389.8,404.1,406.5,460.8,479.3,583.7,595.7,627.8|Hg:404.7,433.9,434.7,435.8,546.1,577.0,579.1,708.2|Tl:535.0|Pb:402.0,405.8,406.2,416.8,500.5,589.6,600.2,722.9|Bi:472.3|Po:417.1,449.3|At:|Rn:430.8,435.0,450.8,457.8,460.9,705.5,726.8,745.0|Fr:422.6,432.5,718.0|Ra:482.6,566.1,620.0,648.7,698.0,711.9,714.1,722.5|Ac:388.6,418.0,418.3,419.4,439.7,446.3,471.7,729.0|Th:380.3,382.8,389.5,396.7,401.2,406.3,411.3,411.6|Pa:398.2,694.6,711.5,722.7,731.9,736.8,747.2,749.3|U:381.2,384.0,385.4,387.1,389.4,394.4,404.3,415.4|Np:398.7,504.5,587.8,693.0,697.2|Pu:420.6,630.5,648.9,653.5,654.4,660.9,688.8,725.8|Am:428.9,466.3,468.2,540.3,542.5,559.8,605.5,640.5|Cm:637.7,655.4,664.0,668.7,670.7,672.7,679.3,716.3|Bk:565.9,570.2,591.1,704.1,710.8,725.2,730.7,739.4|Cf:540.9,572.6,662.3,663.1,667.8,689.5,707.5,730.8".split("|").map(s => { const [k, v] = s.split(":"); return { symbol: k, lines: v ? v.split(",").map(Number) : [] }; });
// Swings of molecules in waves per centimetre, from Shimanouchi 1972. A second row: the same with heavy hydrogen.
export const CHORDS = { water: ["Water", [3657, 1595, 3756], [2671, 1178, 2788]], ammonia: ["Ammonia", [3337, 950, 3444, 1627], [2420, 748, 2564, 1191]], methane: ["Marsh gas, methane", [2917, 1534, 3019, 1306], [2109, 1092, 2259, 996]], co2: ["Carbon dioxide", [1333, 667, 2349]], so2: ["Sulphur dioxide", [1151, 518, 1362]], n2o: ["Laughing gas", [2224, 589, 1285]], h2s: ["Rotten egg gas", [2615, 1183, 2626]], silane: ["Silane", [2187, 975, 2191, 914]], cf4: ["Carbon tetrafluoride", [909, 435, 1281, 632]], ccl4: ["Carbon tetrachloride", [459, 217, 776, 314]] };
// Points that push each other away on a ball, left to come to rest.
export function keepApart(n, rounds = 700) {
  const g = Math.PI * (3 - Math.sqrt(5)), unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  let best = null;
  for (let s = 0; s < 4; s++) {
    let p = Array.from({ length: n }, (_, i) => { const z = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - z * z), a = g * i * (1 + s * .37) + s * i * i; return unit([r * Math.cos(a), r * Math.sin(a), z + s * .01]); }), step = .3;
    const cost = q => { let e = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) e += 1 / Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1], q[i][2] - q[j][2]); return e; };
    let e = cost(p);
    for (let k = 0; k < rounds && step > 1e-8; k++) {
      const q = p.map((a, i) => { const f = [0, 0, 0]; p.forEach((b, j) => { if (i !== j) { const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) ** 3; for (let t = 0; t < 3; t++) f[t] += (a[t] - b[t]) / d; } }); return unit(a.map((x, t) => x + step * f[t] / n)); }), c = cost(q);
      if (c < e) { p = q; e = c; step *= 1.1; } else step *= .5;
    }
    if (!best || e < best.e) best = { p, e };
  }
  return best;
}
// Weight against bond, for a body of so many hydrogen atoms: 1 where the largest planets are.
export const weightWins = atoms => (atoms / 1.37e54) ** (2 / 3);
export const BODIES = [["a bacterium", 6e11], ["a person", 4e28], ["a round icy moon", 2e46], ["the Earth", 3.6e51], ["Jupiter", 1.1e54], ["the Sun", 1.2e57]];
// Cores of atoms in a magnetic field: symbol, isotope, turns a second for each microtesla. The most common isotope that turns. Fluorine corrected, the handbook has a slip.
export const CORES = "H:1:42.577|He:3:32.436|Li:7:16.548|Be:9:5.984|B:11:13.663|C:13:10.708|N:14:3.078|O:17:5.774|F:19:40.078|Ne:21:3.363|Na:23:11.269|Mg:25:2.608|Al:27:11.103|Si:29:8.466|P:31:17.251|S:33:3.272|Cl:35:4.177|K:39:1.989|Ca:43:2.869|Sc:45:10.358|Ti:47:2.404|V:51:11.232|Cr:53:2.411|Mn:55:10.576|Fe:57:1.379|Co:59:10.077|Ni:61:3.811|Cu:63:11.298|Zn:67:2.668|Ga:69:10.248|Ge:73:1.490|As:75:7.315|Se:77:8.164|Br:79:10.704|Kr:83:1.643|Rb:85:4.125|Sr:87:1.851|Y:89:2.093|Zr:91:3.973|Nb:93:10.452|Mo:95:2.785|Ru:101:2.192|Rh:103:1.348|Pd:105:1.957|Ag:107:1.730|Cd:111:9.060|In:115:9.374|Sn:119:15.946|Sb:121:10.242|Te:125:13.524|I:127:8.562|Xe:129:11.842|Cs:133:5.617|Ba:137:4.755|La:139:6.050|Pr:141:13.111|Nd:143:2.352|Sm:147:1.771|Eu:153:4.665|Gd:157:1.829|Tb:159:9.909|Dy:163:2.052|Er:167:1.234|Tm:169:3.531|Yb:173:2.066|Lu:175:4.863|Hf:177:1.728|Ta:181:5.162|W:183:1.796|Re:187:9.817|Os:189:3.353|Ir:193:0.809|Pt:195:9.292|Au:197:0.740|Hg:199:7.713|Tl:205:24.975|Pb:207:9.034|Bi:209:6.962|U:235:0.762".split("|").map(s => { const [k, a, f] = s.split(":"); return { symbol: k, isotope: +a, per: +f }; });
// How tightly each of the first 98 elements holds its last electron, in electronvolts. 0: not known.
export const HOLDS = [13.60,24.59,5.39,9.32,8.30,11.26,14.53,13.62,17.42,21.56,5.14,7.65,5.99,8.15,10.49,10.36,12.97,15.76,4.34,6.11,6.56,6.83,6.75,6.77,7.43,7.90,7.88,7.64,7.73,9.39,6.00,7.90,9.79,9.75,11.81,14.00,4.18,5.69,6.22,6.63,6.76,7.09,7.28,7.36,7.46,8.34,7.58,8.99,5.79,7.34,8.61,9.01,10.45,12.13,3.89,5.21,5.58,5.54,5.47,5.52,5.58,5.64,5.67,6.15,5.86,5.94,6.02,6.11,6.18,6.25,5.43,6.83,7.55,7.86,7.83,8.44,8.97,8.96,9.23,10.44,6.11,7.42,7.29,8.41,0.00,10.75,4.07,5.28,5.17,6.31,5.89,6.19,6.27,6.03,5.97,5.99,6.20,6.28];
// The pair of close tones of the alkali metals, as beats a second forty octaves down. The gap is given in waves per centimetre.
export const PAIRS = [["Sodium", 16956.172, 16973.368], ["Potassium", 12985.186, 13042.896], ["Rubidium", 12578.950, 12816.545], ["Caesium", 11178.2686, 11732.3079], ["Francium", 12237.409, 13923.998]];
// Alike or not: how well a row matches itself some steps on. 1 is perfect. Only pairs with both values count.
export function matches(row, step, from = 0, to = row.length) {
  const a = []; for (let i = from; i < to && i + step < row.length; i++) if (row[i] && row[i + step]) a.push([row[i], row[i + step]]);
  const mean = k => a.reduce((s, p) => s + p[k], 0) / a.length, x = mean(0), y = mean(1); let xy = 0, xx = 0, yy = 0;
  for (const [p, q] of a) { xy += (p - x) * (q - y); xx += (p - x) ** 2; yy += (q - y) ** 2; }
  return a.length < 3 ? 0 : xy / Math.sqrt(xx * yy);
}
// The speed that raises light by the interval p to q, as a triangle: speed is a over c, the clock runs at b over c.
export function flight(p, q) { const g = (a, b) => b ? g(b, a % b) : a; let a = p * p - q * q, b = 2 * p * q, c = p * p + q * q; const d = g(g(a, b), c); return [a / d, b / d, c / d]; }
// Pascal's triangle, kept as rests after division.
export function pascal(rows, by) { const t = [[1 % by]]; for (let n = 1; n < rows; n++) t.push(Array.from({ length: n + 1 }, (_, k) => ((t[n - 1][k - 1] || 0) + (t[n - 1][k] || 0)) % by)); return t; }
// Share of numbers that begin with the digit d, where things grow by multiplying.
export const leads = d => Math.log10(1 + 1 / d);
export function firstDigits(list) { const c = Array(9).fill(0); let n = 0; for (const x of list) { const d = +String(Math.abs(x)).replace(/^[0.]+/, "")[0]; if (d) { c[d - 1]++; n++; } } return c.map(x => x / n); }
// Two tones and the family of their sums (up) and differences (down).
export function toneFamily(r, n = 7) { const up = [1, r], down = [1, r]; for (let i = 0; i < n; i++) up.push(up.at(-1) + up.at(-2)); for (let i = 0; i < n; i++) { const d = down[1] - down[0]; if (d < 1e-6) break; down.unshift(d); } return { up: up.slice(2), down: down.slice(0, -2) }; }
// Groups of four notes, each a fourth wide, stacked up. way: "share" a note, leave a "tone" free, or take "turns" as the Greeks did.
export function fourthStack(n, way) { const out = []; let low = 1; for (let i = 0; i < n; i++) { const high = low * 4 / 3, gap = way == "tone" || (way == "turns" && i % 2 == 1); out.push({ low, high, shared: !gap && i < n - 1 }); low = gap ? high * 9 / 8 : high; } return out; }
// The spectrum of a spectrum (cepstrum) of plain equal pulses. Returns the curve over time and its highest point.
export function pulseEcho(gap, rate = 50, n = 2000) {
  const x = new Float64Array(n); for (let i = 0; i < n; i++) { const t = i / rate, d = t - Math.round(t / gap) * gap; x[i] = Math.exp(-d * d / .0018); }
  const mean = x.reduce((a, b) => a + b) / n, h = n / 2, P = new Float64Array(h); let top = 0;
  for (let k = 1; k < h; k++) { let a = 0, b = 0; const c = 2 * Math.cos(2 * Math.PI * k / n); for (let i = 0; i < n; i++) { const s = (x[i] - mean) * (.5 - .5 * Math.cos(2 * Math.PI * i / n)) + c * a - b; b = a; a = s; } P[k] = Math.max(0, a * a + b * b - c * a * b); top = Math.max(top, P[k]); }
  const out = []; for (let t = .4; t <= 1.3001; t += .005) { let s = 0; for (let k = 1; k < h; k++) s += Math.log(P[k] + top * 1e-5) * Math.cos(2 * Math.PI * k * t * rate / n); out.push([t, s]); }
  const best = out.reduce((a, b) => b[1] > a[1] ? b : a), max = best[1] || 1; return { curve: out.map(([t, s]) => [t, s / max]), peak: best[0] };
}
// How far one millimetre of quartz turns the plane of light, in degrees. A fit to measured values, 400 to 700 nm.
export const quartzTurn = nm => { const l = (nm / 1000) ** 2; return 9.5639 / (l - .0127493) - 2.3113 / (l - .000974) - .1905; };
// White light after a filter: pass(nm) is the share that comes through.
export function lightThrough(pass) { const s = [0, 0, 0], w = [0, 0, 0]; for (let nm = 400; nm <= 700; nm += 5) { const c = colour(nm), p = pass(nm); for (let i = 0; i < 3; i++) { const v = (c[i] / 255) ** 2; s[i] += v * p; w[i] += v; } } return s.map((v, i) => Math.round(255 * Math.min(1, v / w[i]) ** .5)); }
// Chromium in a stone. press = 0 is emerald, 1 is ruby: the two bands that are swallowed move to shorter waves.
export const chromeBands = press => nm => { const g = (at, wide, deep) => deep * Math.exp(-(((nm - at) / wide) ** 2)); return Math.exp(-g(430 - 15 * press, 44, 5) - g(625 - 72 * press, 54, 6)); };
// Six charges in a ring, plus and minus in turn, with bonds that keep their length. squeeze 0 is rest. Returns places and how far the two middles part.
export function sixRing(squeeze) { const top = 1 - .5 * squeeze, x = Math.sqrt(1 - (top - .5) ** 2), at = [[0, top, 1], [x, .5, -1], [x, -.5, 1], [0, -top, -1], [-x, -.5, 1], [-x, .5, -1]], mid = s => at.filter(p => p[2] === s).reduce((a, p) => a + p[1], 0) / 3; return { at, plus: mid(1), minus: mid(-1) }; }
// Place of a star along the path of the Sun in a given year, without its own small movement.
export const ROYAL = [["Aldebaran", 69.79], ["Regulus", 149.83], ["Antares", 249.76], ["Fomalhaut", 333.86]];
export const starPlace = (lon, year) => { const t = (year - 2000) / 100; return ((lon + (5029.0966 * t + 1.11113 * t * t) / 3600) % 360 + 360) % 360; };
// Lists in the same order: a shuffle with a fixed seed, and the crossings between two lists.
export function shuffledList(n, seed) { const a = Array.from({ length: n }, (_, i) => i); if (!seed) return a; let s = seed * 7919 + 13; for (let i = n - 1; i > 0; i--) { s = s * 48271 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const crossings = a => a.reduce((s, x, i) => s + a.slice(i + 1).filter(y => y < x).length, 0);
// What The Crystal Bible promises: one number for each of its 121 entries, one bit for each wish.
export const WISHES = ["Calm", "Protection", "Love", "Courage and confidence", "Money and success", "Sleep and dreams", "A clear mind", "Ideas", "Less fear", "Skin and hair", "Past lives", "A better computer"];
export const STONES = "2cf10901910b3d99070cb3e70c30834006ca70715b049145adb08234910d0ef0ab00a36f3ff0e559a0202eb72f18320a28f3cf3bf0103db069bd74071d7adb00c2086bf16bce34635820081fa02ffef112dcf12b5c30ef5cde6b205347c2f4404d42292250004cf00321160e5094df24b10300240052740adc700f40200f50b9630000023af60d68947b07f00264300740040270f9690df0032c258e28208c0c828c1cb41221ffffc872f2e0105366d40200039828b".match(/.../g).map(x => parseInt(x, 16));
// Colour of a glowing body at a temperature in kelvin, after Planck, for the eye. Below the Draper point, 798 K, it stays black.
export function hotGlow(T) { if (T < 798) return [0, 0, 0]; const B = nm => 1 / (nm ** 5 * (Math.exp(14387769 / (nm * T)) - 1)); let m = 0; for (let n = 400; n <= 700; n += 5) m = Math.max(m, B(n)); const c = lightThrough(n => B(n) / m), top = Math.max(...c), f = Math.min(1, .3 + (T - 798) / 900); return c.map(v => Math.round(v / top * 255 * f)); }
// The same colours in different rows. K black, W white, Y yellow, R red, G green, B blue, O orange, V violet, A ash, S smoke, P all at once.
export const COLOUR_ROWS = [["Greek alchemy", "KWYR"], ["The Mirror, 1597", "KGPWAR"], ["China, birth of phases", "GRYWK"], ["The glasses of Ashlag", "WRGK"], ["Old lotus text", "YWRSW"], ["Words in languages", "KWRYGB"], ["Hot iron and stars", "KROYWB"], ["Rainbow", "ROYGBV"]];
// Fourteen scales in cents, from DaMuSc, CC BY 4.0, McBride, Passmore and Tlusty 2023. "m" is measured, "t" is from theory.
export const WORLD_SCALES = [["Europe, major in whole numbers", "t", [0, 204, 386, 498, 702, 884, 1088, 1200]], ["Java, slendro", "m", [0, 263, 486, 739, 975, 1200]], ["Java, pelog", "m", [0, 167, 412, 537, 683, 935, 1100, 1200]], ["Thailand, xylophone", "m", [0, 200, 340, 537, 699, 881, 1043, 1207]], ["Malawi, Asena", "m", [0, 136, 311, 512, 693, 873, 1052, 1200]], ["Gambia, kora, Silaba", "m", [0, 200, 385, 500, 700, 900, 1085, 1200]], ["Uganda, five notes", "m", [0, 239, 475, 713, 948, 1192]], ["Ethiopia, Tizita", "m", [0, 210, 385, 725, 865, 1190]], ["Iran, Shur", "t", [0, 133, 294, 498, 702, 792, 996, 1200]], ["Arab world, Bayati", "t", [0, 200, 350, 500, 700, 850, 1000, 1200]], ["Japan, koto", "m", [0, 185, 337, 683, 790, 1200]], ["Scotland, bagpipe", "m", [0, 182, 347, 498, 702, 852, 1017, 1200]], ["Georgia, singers", "m", [0, 190, 364, 530, 693, 891, 1077, 1245]], ["Solomon Islands, panpipe", "m", [0, 200, 411, 644, 838, 1011, 1211]]];
// Pairs of notes that stand near a pure fifth, 702 cents, going round the octave.
export function pureFifths(s, near = 20) { const o = s.at(-1), p = s.slice(0, -1), out = []; p.forEach((a, i) => p.forEach((b, j) => { if (i !== j && Math.abs((((b - a) % o + o) % o) * 1200 / o - 702) <= near) out.push([i, j]); })); return out; }
// The three Greek families of four notes, twice, with a whole tone between, in hundredths of a piano step. From hypate to nete.
export const GREEK_RINGS = { dia: [100, 200, 200, 200, 100, 200, 200], chr: [100, 100, 300, 200, 100, 100, 300], enh: [50, 50, 400, 200, 50, 50, 400] };
// The same ring begun n steps later: the sum of the steps so far, from 0 to 1200.
export function ringFrom(steps, n) { const r = steps.slice(n).concat(steps.slice(0, n)), out = [0]; for (const s of r) out.push(out.at(-1) + s); return out; }
// The seven planets of the old sky, from the slowest to the fastest, and the ruler of each sign from Aries on (places in that row).
export const OLD_ROW = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];
export const SIGN_LORDS = [2, 4, 5, 6, 3, 5, 4, 2, 1, 0, 0, 1];
export const readsBothWays = a => a.every((x, i) => x === a[a.length - 1 - i]);
// Steady wind over a closed, flat, shallow lake: h dh/dx = wind stress / (density x g). d is the depth at rest, L the length in metres.
export const windPush = U => 1.225 * 2e-3 * U * U / (1025 * 9.81);
export function windLake(U, d, L) { const k = 2 * windPush(U), x0 = k ? L - (1.5 * d * L / Math.sqrt(k)) ** (2 / 3) : -1; if (x0 >= 0) return { dry: x0, h: x => x <= x0 ? 0 : Math.sqrt(k * (x - x0)) };
  let lo = 0, hi = d * d; const vol = q => k ? ((q + k * L) ** 1.5 - q ** 1.5) / (1.5 * k) : Math.sqrt(q) * L; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; vol(m) > d * L ? hi = m : lo = m; } return { dry: 0, h: x => Math.sqrt(lo + k * x) }; }
// All ways to make a fourth, 4/3, from three steps (n+1)/n, the widest step first.
export function fourthCuts() { const out = []; for (let a = 4; a < 10; a++) for (let b = a; b < 64; b++) { const p = 4 * a * b, q = 3 * (a + 1) * (b + 1), d = p - q; if (d > 0 && q % d === 0 && q / d >= b) out.push([a, b, q / d]); } return out; }
// The song of Seikilos: [syllable, accent (/ high, ~ high and falling, empty), [[half steps above the low a, length], ...]].
export const SEIKILOS = [[["ho", "/", [[0, 1]]], ["son", "", [[7, 2]]], ["zes", "~", [[7, 3]]], ["phai", "/", [[4, 1], [5, 1], [7, 1]]], ["nou", "", [[5, 3]]]],
  [["me", "", [[4, 1]]], ["den", "", [[5, 2]]], ["ho", "/", [[7, 1]]], ["los", "", [[5, 1], [4, 1]]], ["sy", "", [[2, 1]]], ["ly", "", [[0, 2]]], ["pou", "~", [[2, 1], [-2, 2]]]],
  [["pros", "", [[0, 1]]], ["o", "", [[4, 2]]], ["li", "/", [[7, 1]]], ["gon", "", [[5, 1], [4, 1]]], ["es", "", [[5, 1]]], ["ti", "", [[4, 2]]], ["to", "", [[0, 1]]], ["zen", "~", [[2, 1], [-2, 1]]]],
  [["to", "", [[0, 1]]], ["te", "/", [[4, 2]]], ["los", "", [[2, 1]]], ["ho", "", [[5, 1]]], ["chro", "/", [[7, 1]]], ["nos", "", [[4, 1]]], ["a", "", [[0, 1]]], ["pai", "", [[0, 1]]], ["tei", "~", [[0, 1], [-3, 1], [-5, 1]]]]];
// The metals of the seven planets, in the order of OLD_ROW, with their atomic numbers.
export const OLD_METALS = [["lead", 82], ["tin", 50], ["iron", 26], ["gold", 79], ["copper", 29], ["quicksilver", 80], ["silver", 47]];
export const walkRound = (start, step, n = 7) => Array.from({ length: n }, (_, i) => (start + i * step) % 7);
// Metals in water: [name, standard potential in volts, charge of the ion, atomic mass].
export const IN_WATER = { Zn: ["zinc", -.76, 2, 65.38], Fe: ["iron", -.44, 2, 55.85], Sn: ["tin", -.14, 2, 118.71], Pb: ["lead", -.13, 2, 207.2], Cu: ["copper", .34, 2, 63.55], Ag: ["silver", .8, 1, 107.87], Au: ["gold", 1.5, 3, 196.97] };
export function exchange(plate, dissolved) { const [, a, p, m] = IN_WATER[plate], [, b, q, n] = IN_WATER[dissolved]; return { volts: b - a, goes: b > a, atoms: p / q, grams: p / q * n / m }; }
// Boxes of the Bible in cubits: length, width, height. The inner sizes of the tent follow from its boards and curtains.
export const HOLY_BOXES = { ark: ["The ark of the covenant", 2.5, 1.5, 1.5], table: ["The table", 2, 1, 1.5], incense: ["The altar of incense", 1, 1, 2], altar: ["The great altar", 5, 5, 3], tent: ["The whole tent", 30, 10, 10], inner: ["Its inner room", 10, 10, 10], temple: ["The temple of Solomon", 60, 20, 30], holy: ["The inner room of the temple", 20, 20, 20], noah: ["The ship of Noah", 300, 50, 30] };
export function smallRatio(l) { const gcd = (a, b) => b ? gcd(b, a % b) : a, n = l.map(x => Math.round(x * 2)), g = n.reduce(gcd); return n.map(x => x / g); }
// A plain open flute: length, first hole and distance between holes in metres. The tone goes as one over the length that still sounds.
export const fluteTones = (L, first, gap, holes) => [L, ...Array.from({ length: holes }, (_, i) => L - first - i * gap)].filter(l => l > .03).map(l => 343 / (2 * l));
// Glass and water: index = a + b / (wavelength in micrometres) squared. Bending in a prism held for least bending, in radians.
export const GLASSES = { crown: ["Window glass", 1.5046, .0042], flint: ["Crystal glass with lead", 1.728, .01342], water: ["Water between glass plates", 1.324, .00305] };
export function prismBend(glass, angle, um) { const [, a, b] = GLASSES[glass], s = (a + b / um ** 2) * Math.sin(angle * Math.PI / 360); return s < 1 ? 2 * Math.asin(s) - angle * Math.PI / 180 : NaN; }
// A hundred families trade by fair chance (the yard sale model). Every `reset` years all go back to one field; 0 means never. Same seed, same story.
export function fieldTrade(years, reset, stake = .2, seed = 3) {
  let s = seed, a = Array(100).fill(1); const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, top = [];
  for (let y = 1; y <= years; y++) { for (let t = 0; t < 50; t++) { const i = Math.floor(r() * 100), j = Math.floor(r() * 100); if (i == j) continue; const d = stake * Math.min(a[i], a[j]) * (r() < .5 ? 1 : -1); a[i] += d; a[j] -= d; }
    top.push([...a].sort((p, q) => q - p).slice(0, 10).reduce((p, q) => p + q, 0)); if (reset && y % reset == 0) a = Array(100).fill(1); }
  return { fields: a.sort((p, q) => q - p), top };
}
