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
