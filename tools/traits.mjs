// What is special about a number, and how special is that? Each trait comes with how many numbers up to there share it.
const isWhole = x => Math.abs(x - Math.round(x)) < 1e-9;
export const TRAITS = [
  ["makes a triangle in pebbles", n => isWhole((Math.sqrt(8 * n + 1) - 1) / 2)],
  ["is a square", n => isWhole(Math.sqrt(n))],
  ["is a cube", n => isWhole(Math.cbrt(n))],
  ["comes from doubling one", n => isWhole(Math.log2(n))],
  ["is the sum of its own parts, a perfect number", n => { if (n < 2) return false; let s = 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) s += d + (d * d === n ? 0 : n / d); return s === n; }],
  ["is prime: only one and itself divide it", n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }],
  ["stands in the row of Fibonacci", n => isWhole(Math.sqrt(5 * n * n + 4)) || isWhole(Math.sqrt(5 * n * n - 4))],
  ["divides the 360 degrees of a circle", n => 360 % n === 0],
  ["reads the same backwards", n => n > 9 && String(n) === [...String(n)].reverse().join("")],
  ["can be shared by seven", n => n % 7 === 0],
  ["can be shared by nine, so its digits lead to nine", n => n % 9 === 0]
];
export function traits(n) {
  if (!Number.isInteger(n) || n < 1 || n > 1e4) return null;
  const top = Math.max(100, 10 ** Math.ceil(Math.log10(n)));
  return { n, top, has: TRAITS.filter(([, f]) => f(n)).map(([name, f]) => { let c = 0; for (let i = 1; i <= top; i++) c += f(i); return { name, count: c, one_in: Math.round(top / c) }; }).sort((a, b) => a.count - b.count) };
}
// How many numbers up to top have at least one trait: this shows how easy it is to be special.
export function special(top = 100) { let c = 0; for (let i = 1; i <= top; i++) if (TRAITS.some(([, f]) => f(i))) c++; return c; }
