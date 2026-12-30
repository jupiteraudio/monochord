// What arithmetic alone says about a whole number, and how other systems write it. Copied into the page by the build, like decode.mjs.
const HEB = "אבגדהוזחטיכלמנסעפצקרשת", GRK = "αβγδεϛζηθικλμνξοπϟρστυφχψωϡ";
export const divisors = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
export function letterNumeral(n, abc) {
  let out = "", rest = n;
  for (let i = abc.length - 1; i >= 0; i--) { const v = (i % 9 + 1) * 10 ** Math.floor(i / 9); while (rest >= v) { out += abc[i]; rest -= v; } }
  return out;
}
export function roman(n) { let s = ""; for (const [v, t] of [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { s += t; n -= v; } return s; }
export function places(n, base) { const d = []; do { d.unshift(n % base); n = Math.floor(n / base); } while (n); return d; }
export function writings(n) {
  // Hebrew writes 15 and 16 as 9 + 6 and 9 + 7, so as not to write a name of God.
  const he = n % 100 === 15 || n % 100 === 16 ? letterNumeral(n - n % 100, HEB) + (n % 100 === 15 ? "טו" : "טז") : letterNumeral(n, HEB);
  return [["Hebrew letters", he], ["Greek letters", letterNumeral(n, GRK) + "ʹ"], ["Roman", roman(n)], ["In twos", places(n, 2).join("")], ["In twelves", places(n, 12).join(" : ")], ["In twenties", places(n, 20).join(" : ")], ["In sixties", places(n, 60).join(" : ")]];
}
export function facts(n) {
  const d = divisors(n), parts = d.slice(0, -1), sum = parts.reduce((a, b) => a + b, 0), out = [], r = Math.sqrt(n), t = (Math.sqrt(8 * n + 1) - 1) / 2, c = Math.round(Math.cbrt(n));
  out.push(n === 1 ? "It divides every number, and only itself divides it." : d.length === 2 ? "Prime: only one and itself divide it." : `It can be divided by ${d.join(", ")}.`);
  if (n > 1) out.push(sum === n ? `Perfect: its smaller parts add up to it again, ${[...parts].reverse().join(" + ")} = ${n}.` : `Its smaller parts add up to ${sum}, ${sum < n ? "less" : "more"} than itself. The old word is ${sum < n ? "deficient" : "abundant"}.`);
  if (n > 1 && Number.isInteger(t)) out.push(`A triangle of pebbles: 1 to ${t} add up to ${n}.`);
  const o = Math.floor(r); if (n > 1 && o * (o + 1) === n) out.push(`An oblong of pebbles, one longer than wide: ${o} times ${o + 1}. The even numbers from 2 to ${2 * o} add up to it.`);
  if (n > 1 && Number.isInteger(r)) out.push(`A square: ${r} times ${r}.`);
  if (n > 1 && c ** 3 === n) out.push(`A cube: ${c} times ${c} times ${c}.`);
  out.push(`The numbers from 1 to ${n} add up to ${n * (n + 1) / 2}.`);
  if (n > 2) { const a = 360 / n; out.push(`A circle in ${n} equal parts: ${Number.isInteger(a) ? a : "about " + a.toFixed(2)} degrees each.`); }
  return out;
}
// What a number is made of, and what it makes: pairs of factors, prime factors, and the first multiples.
export function family(n, count = 12) {
  const pairs = divisors(n).filter(d => d * d <= n).map(d => [d, n / d]), primes = []; let r = n;
  for (let p = 2; r > 1; p++) while (r % p === 0) { primes.push(p); r /= p; }
  return { divisors: divisors(n), pairs, primes, multiples: Array.from({ length: count }, (_, i) => n * (i + 1)) };
}
const STEP = ["the same note as", "a semitone above", "a whole tone above", "a minor third above", "a major third above", "a fourth above", "close to a tritone above", "a fifth above", "a minor sixth above", "a major sixth above", "a minor seventh above", "a major seventh above"];
// The n-th part of a string sounds n times as fast. Named by the nearest step of the equal scale, with the difference in cents.
export function overtone(n) {
  const cents = 1200 * Math.log2(n), oct = Math.floor((cents + 50) / 1200), rest = cents - 1200 * oct, k = Math.round(rest / 100), off = Math.round(rest - 100 * k);
  return { octaves: oct, step: k, off, text: `${STEP[k]} the open string${oct ? `, ${oct} ${oct === 1 ? "octave" : "octaves"} higher` : ""}${off ? `, and ${Math.abs(off)} cents ${off > 0 ? "sharp" : "flat"} of the piano` : ""}` };
}
export function numberProblems(d, concepts, sources) {
  const out = [], ids = new Set(concepts.map(c => c.id));
  for (const p of d.pages) if (!ids.has(p.id)) out.push(`numbers: unknown page ${p.id}`);
  for (const s of d.systems) { if (!sources[s.source]) out.push(`numbers, ${s.id}: unknown source ${s.source}`); if (!s.name || !s.about || !s.at) out.push(`numbers, ${s.id}: not complete`); for (const n of Object.keys(s.says)) if (!(+n >= 1 && +n <= 12)) out.push(`numbers, ${s.id}: ${n} is outside one to twelve`); }
  const big = concepts.find(c => c.id === "beyond-twelve"); if (big && d.beyond) for (const k of big.claims) { const n = k.text.match(/^(\d+): /)?.[1]; if (!n || !d.beyond[n]?.name) out.push(`numbers beyond twelve: "${k.text.slice(0, 40)}" needs a number with a name`); }
  return out;
}
