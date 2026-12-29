// Finds the passages that answer a question best. No AI inside: rare words count more than common ones, and a word also matches its longer forms.
const plain = s => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}.]+/gu)?.map(w => w.replace(/^\.+|\.+$/g, "")).filter(Boolean) ?? [];
const STOP = new Set("a an and are as at be by can did do does for from had has have how i in into is it its me of on or say says than that the their them there these they this to was were what when where which who why will with about tell explain really make made get think thought want need much many mean means meaning".split(" "));
const stem = w => w.length > 4 ? w.replace(/(ations?|ating|ated|ates|ate|ings?|ied|ies|ers?|ed|es|s|y|e)$/, "") || w : w;
// Words that people use for the same thing. A match through a neighbour counts for less.
const KIN = [["lift", "raise", "rise", "rose", "levitate", "float", "fly", "flew", "hover", "antigravity"], ["sound", "music", "song", "tone", "note", "chant", "sing", "lyre", "drums", "acoustic"], ["stone", "stones", "rock", "block", "pyramid"], ["saint", "friar", "monk", "monks", "holy", "miracle"], ["heal", "cure", "medicine", "remedy", "therapy"], ["ufo", "ufos", "saucer", "saucers", "flying"], ["frequency", "hertz", "vibration", "rhythm", "pitch"], ["light", "colour", "color", "laser"], ["proof", "evidence", "test", "tested", "study", "placebo"], ["universe", "cosmos", "heaven", "world"], ["body", "human", "person", "man"], ["god", "creator", "divine"], ["magnet", "magnets", "magnetic", "magnetism"]].map(g => g.map(w => stem(w)));
const kin = w => [...new Set(KIN.filter(g => g.includes(w)).flat())].filter(x => x !== w);
export function passages(D) {
  const s = id => { const x = D.sources[id] ?? {}; return `${x.author} ${x.title}`; };
  return [
    ...D.concepts.map(c => ({ kind: "concept", concept: c.id, name: c.name, text: `${c.name}. ${c.summary}`, extra: c.also.join(" ") })),
    ...D.concepts.flatMap(c => c.claims.map((k, i) => ({ kind: "claim", concept: c.id, index: i, text: k.text, extra: `${c.name} ${c.also.join(" ")} ${k.note ?? ""} ${[...k.sources, ...k.against].map(x => s(x.id) + " " + (x.at ?? "")).join(" ")}` }))),
    ...D.concepts.flatMap(c => (c.common ?? []).flatMap(r => r.cells.map(x => ({ kind: "comparison", concept: c.id, text: `${r.name}. ${x.field}: ${x.text}`, extra: c.name, source: x.source })))),
    ...D.freq.items.map(x => ({ kind: "tone", text: `${x.name}. ${x.text}`, extra: x.hz ? `${x.hz} hertz hz frequency` : "hertz frequency", hz: x.hz, source: x.source })),
    ...D.freq.pairs.map(x => ({ kind: "likeness", text: `${x.above} and ${x.below}. ${x.share} Where it ends: ${x.limit}`, extra: "above below", sources: x.sources })),
    ...D.time.events.map(x => ({ kind: "event", text: `${x.when}: ${x.text}`, extra: "", source: x.source })),
    ...D.books.list.map(x => ({ kind: "reading", text: `${x.title}, ${x.author}, ${x.when}`, extra: `${x.theme ?? ""} ${x.note ?? ""}`, read: x.read }))
  ];
}
export function ask(D, question, limit = 8) {
  const P = passages(D).map(p => ({ p, a: new Set(plain(p.text).map(stem)), b: new Set(plain(p.extra).map(stem)), n: new Set(plain(p.name).map(stem)) }));
  const words = [...new Set(plain(question).filter(w => !STOP.has(w)).map(stem))]; if (!words.length) return { words, answers: [] };
  const has = (set, w) => set.has(w) || w.length > 4 && [...set].some(x => x.startsWith(w) || x.length > 4 && w.startsWith(x));
  const M = words.map(w => { const near = kin(w); return P.map(x => has(x.a, w) ? 1 : near.some(k => has(x.a, k)) ? .7 : has(x.b, w) ? .5 : near.some(k => has(x.b, k)) ? .3 : 0); }), idf = M.map(r => Math.log(1 + P.length / (r.filter(Boolean).length || .5)));
  const best = idf.reduce((s, v) => s + v, 0) || 1, lift = { claim: 1.25, comparison: 1.1, concept: 1.1 };
  // A page that is about the rarest word of the question comes before pages that only mention it.
  const key = words[idf.indexOf(Math.max(...idf.filter((_, j) => P.some(x => x.n.has(words[j])))))];
  const scored = P.map((x, i) => { const hit = words.filter((_, j) => M[j][i]), s = idf.reduce((t, v, j) => t + v * M[j][i], 0); const { name, ...p } = x.p; return { ...p, score: s / best * (lift[x.p.kind] ?? 1) * (key && x.n.has(key) ? 1.6 : 1), matched: hit.length }; }).filter(x => x.score > .18).sort((a, b) => b.score - a.score);
  return { words, unknown_words: words.filter((_, j) => !M[j].some(Boolean)), answers: scored.slice(0, limit) };
}
