// Looks for what nobody has written down yet: ideas that share numbers, sources or centuries, and tones that crowd together.
// Every result says how it was found. A pattern is a question to study, never a proof.
import { apart } from "./tones.mjs";
const refs = c => new Set([...c.claims.flatMap(k => [...k.sources, ...k.against].map(s => s.id)), ...(c.timeline ?? []).map(t => t.source)]);
export function patterns(D, { concept = "", limit = 10 } = {}) {
  const C = D.concepts, N = C.length, linked = new Set(D.edges.flatMap(e => [e.a + "|" + e.b, e.b + "|" + e.a])), R = new Map(C.map(c => [c.id, refs(c)]));
  const users = f => { const m = new Map(); for (const c of C) for (const x of f(c)) m.set(x, (m.get(x) ?? 0) + 1); return m; };
  const nu = users(c => c.numbers), su = users(c => R.get(c.id)), weight = n => Math.log2(N / n), near = new Map(C.map(c => [c.id, new Set()]));
  for (const e of D.edges) { near.get(e.a)?.add(e.b); near.get(e.b)?.add(e.a); }
  const pairs = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const a = C[i], b = C[j]; if (linked.has(a.id + "|" + b.id) || concept && a.id !== concept && b.id !== concept) continue;
    const numbers = a.numbers.filter(n => b.numbers.includes(n)), sources = [...R.get(a.id)].filter(s => R.get(b.id).has(s)), via = [...near.get(a.id)].filter(x => near.get(b.id).has(x));
    const score = numbers.reduce((s, n) => s + weight(nu.get(n)), 0) + sources.reduce((s, x) => s + weight(su.get(x)), 0) + via.reduce((s, x) => s + weight(Math.max(2, near.get(x).size)) / 2, 0);
    if (numbers.length + sources.length && score > 0) pairs.push({ a: a.id, b: b.id, score: +score.toFixed(1), numbers, sources, both_linked_to: via });
  }
  pairs.sort((x, y) => y.score - x.score);
  const T = D.freq.items.filter(x => x.hz && !x.rough && !x.same), close = [];
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const c = Math.abs(apart(T[i].hz, T[j].hz)); if (c <= 5 && T[i].hz !== T[j].hz) close.push({ a: T[i].name, b: T[j].name, cents: +c.toFixed(1), octaves_between: Math.round(Math.abs(Math.log2(T[i].hz / T[j].hz))) }); }
  close.sort((x, y) => x.cents - y.cents);
  const total = T.length * (T.length - 1) / 2;
  return { how: "Ideas not linked yet, ranked by what they share. Rare numbers and rare sources weigh more. This is a question to study, not a proof.", hidden_links: pairs.slice(0, limit), shared_numbers: concept ? undefined : [...nu].filter(([, n]) => n > 2).sort((x, y) => y[1] - x[1]).map(([number]) => ({ number, concepts: C.filter(c => c.numbers.includes(number)).map(c => c.id) })), tones: concept ? undefined : { how: "Pairs of tones within 5 cents of each other, octaves ignored.", found: close.length, expected_by_chance: +(total * 5 / 600).toFixed(1), closest: close.slice(0, limit) } };
}
