// Pure functions shared by the build, the checks and the tests.
export const STATUS = {
  several:  ["Several witnesses", "At least two sources that do not copy each other say it."],
  repeated: ["Repeated", "Several sources say it, but they go back to one witness."],
  single:   ["Single witness", "One witness so far. A second one is wanted."],
  disputed: ["Disputed", "Sources contradict each other. Both sides are shown."],
  none:     ["No source found", "Often said, but no source read so far supports it."]
};
// What kind of statement a claim is. This says how one could find out, not what the answer is.
export const SORTS = {
  worked: ["Can be worked out", "Sums and geometry. You can check it yourself with pencil and paper."],
  tested: ["Can be tested", "A statement about the world that a measurement can support or refute. The sources say how far that has been done."],
  past:   ["About the past", "Who said, made or used something, and when. Historians weigh this."],
  taught: ["Taught or told", "A teaching, a symbol or a story. The sources show that it was taught. No measurement decides it."]
};
// Counts witnesses, not books: sources that share a witness count once.
export function status(claim, sources) {
  if (!claim.sources.length) return "none";
  if (claim.against.length) return "disputed";
  const w = new Set(claim.sources.map(s => s.witness || sources[s.id].witness));
  return w.size > 1 ? "several" : claim.sources.length > 1 ? "repeated" : "single";
}
export function edges(concepts) {
  const seen = new Map();
  for (const c of concepts) for (const k of c.claims) for (const to of k.links) {
    const key = [c.id, to].sort().join("|");
    if (!seen.has(key)) seen.set(key, { a: c.id, b: to, why: k.text });
  }
  return [...seen.values()];
}
export function problems(concepts, sources) {
  const ids = new Set(concepts.map(c => c.id)), out = [];
  for (const c of concepts) {
    const at = m => out.push(`${c.id}: ${m}`);
    for (const f of ["name", "summary", "roots", "timeline", "claims"]) if (!c[f]) at(`missing ${f}`);
    if (c.roots?.length && !sources[c.roots_source]) at("roots have no known source");
    for (const t of c.timeline || []) if (!sources[t.source]) at(`timeline ${t.when}: unknown source ${t.source}`);
    for (const row of c.common || []) for (const x of row.cells) if (!sources[x.source]) at(`common ground, ${row.name}: unknown source ${x.source}`);
    for (const k of c.claims || []) {
      for (const s of [...k.sources, ...k.against]) if (!sources[s.id]) at(`unknown source ${s.id}`);
      if (!SORTS[k.sort]) at(`claim without a sort: ${k.text}`);
      if (!k.sources.length && !k.against.length) at(`claim with no source at all: ${k.text}`);
      for (const l of k.links) if (!ids.has(l)) at(`unknown link ${l}`);
    }
  }
  return out;
}
// One list of dated events: the general ones plus the history of every concept, sorted, each in its period.
export function chronicle(T, concepts) {
  const wide = new Set(T.wider_sources), all = T.events.map(e => ({ ...e }));
  for (const c of concepts) for (const t of c.timeline) all.push({ lane: wide.has(t.source) ? "wider" : "esoteric", ...t, concept: c.id });
  for (const e of all) e.era = T.eras.findIndex(p => e.year >= p.from && e.year < p.to);
  return all.sort((a, b) => a.year - b.year);
}
export function timeProblems(T, concepts, sources) {
  const out = [];
  T.eras.forEach((p, i) => { if (i && p.from !== T.eras[i - 1].to) out.push(`period ${p.id}: gap or overlap`); });
  for (const p of T.eras) {
    if (!p.definition || !p.overview) out.push(`period ${p.id}: needs a definition and an overview`);
    for (const k of ["people", "ideas", "things"]) {
      const list = p[k] || [];
      if (list.length > 4) out.push(`period ${p.id}: more than 4 ${k}. Choose, do not pile up`);
      for (const x of list) {
        if (x.text.length > 110) out.push(`${p.id}, ${x.name}: longer than one line`);
        if (!T.regions.includes(x.region)) out.push(`${p.id}, ${x.name}: unknown region ${x.region}`);
        if (!sources[x.source]) out.push(`${p.id}, ${x.name}: unknown source ${x.source}`);
      }
    }
    if (p.meeting && !sources[p.meeting.source]) out.push(`period ${p.id}: meeting without a known source`);
  }
  if (!sources[T.note_source]) out.push("timeline note: unknown source");
  for (const e of chronicle(T, concepts)) {
    if (e.era < 0) out.push(`event ${e.when}: outside every period`);
    if (!sources[e.source]) out.push(`event ${e.when}: unknown source ${e.source}`);
    if (!["esoteric", "wider"].includes(e.lane)) out.push(`event ${e.when}: unknown lane ${e.lane}`);
  }
  return out;
}
export function decoderProblems(d, concepts, sources, decode) {
  const ids = new Set(concepts.map(c => c.id)), out = [];
  for (const x of d.readings) { if (!sources[x.source]) out.push(`reading ${x.n}: unknown source ${x.source}`); if (x.concept && !ids.has(x.concept)) out.push(`reading ${x.n}: unknown concept ${x.concept}`); }
  for (const m of d.methods) for (const s of m.sources) if (!sources[s]) out.push(`method ${m.name}: unknown source ${s}`);
  for (const [script, l] of Object.entries(d.words)) for (const x of l) if (decode(x.form)?.script !== script) out.push(`word ${x.form}: not ${script}`);
  return out;
}
export function frequencyProblems(d, sources) {
  const out = [];
  d.regions.forEach((p, i) => { if (i && p.from !== d.regions[i - 1].to) out.push(`region ${p.id}: gap or overlap`); });
  for (const x of d.items) { if (!sources[x.source]) out.push(`${x.name}: unknown source ${x.source}`); if (!["world", "body", "idea"].includes(x.lane)) out.push(`${x.name}: unknown lane`); if (!(x.hz > 0 || x.to > x.from)) out.push(`${x.name}: no frequency`); }
  for (const p of d.pairs) { if (!d.kinds[p.kind]) out.push(`${p.above}: unknown kind`); if (!p.limit) out.push(`${p.above}: say where the likeness ends`); for (const s of p.sources) if (!sources[s]) out.push(`${p.above}: unknown source ${s}`); }
  return out;
}
// The reading list: books to read, plus every source the almanac already cites, placed by where it is used.
export function library(R, T, concepts, sources) {
  const theme = { quadrivium: "Number and geometry", quantum: "Physics and chemistry", "orbits-in-step": "Physics and chemistry", "sounding-cosmos": "Physics and chemistry", "law-of-octaves": "Physics and chemistry", "gospel-of-thomas": "Hermetism and gnosis", transduction: "Frequency", resonance: "Frequency", "resonant-room": "Frequency", cymatics: "Frequency", levitation: "Frequency", homeopathy: "Frequency", "flying-saucers": "Frequency", tesla: "Tesla", alchemy: "Alchemy", crystals: "Crystals", gematria: "Kabbalah", "music-of-the-spheres": "Music and harmony", "western-esotericism": "Foundations", "macrocosm-and-microcosm": "Hermetism and gnosis", "cosmic-octave": "Frequency", "solfeggio-tones": "Frequency", "vortex-mathematics": "Frequency", "ley-lines": "Modern occultism", "theosophy": "Modern occultism" };
  const kind = { primary: "Original text", scholarship: "Scholarship" }, out = R.list.map(x => ({ ...x }));
  for (const s of Object.values(sources)) {
    if (s.author === "Wikipedia" || s.kind === "etymology" || out.some(x => x.title === s.title)) continue;
    const cs = concepts.filter(c => JSON.stringify([c.claims, c.timeline, c.common || []]).includes(`"${s.id}"`)).map(c => c.id), eras = new Set(), regions = new Set();
    for (const p of T.eras) for (const x of [...p.people, ...p.ideas, ...p.things]) if (x.source === s.id) { eras.add(p.id); regions.add(x.region); }
    for (const e of [...T.events, ...concepts.flatMap(c => c.timeline)]) if (e.source === s.id) eras.add(T.eras.find(p => e.year >= p.from && e.year < p.to).id);
    if (s.kind === "primary") { const p = T.eras.find(p => s.year >= p.from && s.year < p.to); if (p) eras.add(p.id); }
    out.push({ title: s.title, author: s.author, when: s.when || "", theme: theme[cs[0]] || (cs.length ? "Number and geometry" : regions.size && !regions.has("Europe") ? "World traditions" : "Foundations"), kind: kind[s.kind] || "Reference", eras: T.eras.map(p => p.id).filter(i => eras.has(i)), regions: [...regions], concepts: cs, url: s.url, read: "used", note: "" });
  }
  return out;
}
export function readingProblems(R, T, concepts) {
  const eras = new Set(T.eras.map(p => p.id)), ids = new Set(concepts.map(c => c.id)), out = [], seen = new Set();
  for (const x of R.list) {
    const at = m => out.push(`reading "${x.title}": ${m}`);
    if (seen.has(x.title)) at("listed twice"); seen.add(x.title);
    if (!R.reads[x.read]) at("unknown reading state");
    for (const e of x.eras) if (!eras.has(e)) at(`unknown period ${e}`);
    for (const g of x.regions) if (!T.regions.includes(g)) at(`unknown region ${g}`);
    for (const c of x.concepts) if (!ids.has(c)) at(`unknown concept ${c}`);
  }
  return out;
}
// The large themes and what they hold. A branch is an id, or [id, [branches]]. Every idea has exactly one place.
export function branches(list, theme, up = null, depth = 0) { return list.flatMap(b => { const [id, kids] = Array.isArray(b) ? b : [b, []]; return [{ id, theme, up, depth, kids: kids.map(k => Array.isArray(k) ? k[0] : k) }, ...branches(kids, theme, id, depth + 1)]; }); }
export function familyProblems(F, concepts, sources) {
  const all = F.themes.flatMap(t => branches(t.holds, t.id)).map(b => b.id), ids = concepts.map(c => c.id), out = [];
  for (const id of ids) { const n = all.filter(x => x === id).length; if (n !== 1) out.push(`families: ${id} stands in ${n} places`); }
  for (const id of all) if (!ids.includes(id)) out.push(`families: unknown concept ${id}`);
  for (const t of F.themes) if (!t.name || !t.summary || !t.study || !ids.includes(t.figure)) out.push(`families: ${t.id} is not complete`);
  if (!sources[F.source]) out.push("families: unknown source"); return out;
}

// Paths: claims in an order that tells a story. Each step names a concept and the first words of one claim there.
export function walk(P, concepts) {
  return P.list.map(p => ({ ...p, steps: p.steps.map(x => ({ concept: x.concept, say: x.say, claim: (concepts.find(c => c.id === x.concept)?.claims ?? []).findIndex(k => k.text.startsWith(x.claim)) })) }));
}
export function pathProblems(P, concepts) {
  const out = [], seen = new Set();
  for (const p of P.list) {
    if (seen.has(p.id)) out.push(`path ${p.id}: listed twice`); seen.add(p.id);
    if (!p.name || !p.lead || !p.end || !concepts.some(c => c.id === p.figure)) out.push(`path ${p.id}: is not complete`);
    for (const x of p.steps) { const n = (concepts.find(c => c.id === x.concept)?.claims ?? []).filter(k => k.text.startsWith(x.claim)).length; if (n !== 1) out.push(`path ${p.id}: ${n} claims in ${x.concept} start with "${x.claim}"`); }
  }
  return out;
}

// Resolves a pointer {concept, claim: "first words"} to the place of the claim. Returns -1 when it is missing or not unique.
export function find(x, concepts) { const l = (concepts.find(c => c.id === x.concept)?.claims ?? []).map((k, i) => [k, i]).filter(([k]) => k.text.startsWith(x.claim)); return l.length === 1 ? l[0][1] : -1; }
export function loreProblems({ learn, patterns, monuments, symbols, begin, crossing }, concepts, sources, regions) {
  const ids = new Set(concepts.map(c => c.id)), out = [], src = (l, m) => l.forEach(i => { if (!sources[i]) out.push(`${m}: unknown source ${i}`); });
  for (const id of ids) { const x = learn.ideas[id]; if (!x || !x.what || !x.why || !x.try || !x.ask) out.push(`learn: ${id} has no full explanation`); }
  for (const id in learn.ideas) if (!ids.has(id)) out.push(`learn: unknown concept ${id}`);
  for (const p of patterns.list) { if (!ids.has(p.figure) || !p.test || !p.try || p.why.length < 2) out.push(`pattern ${p.id}: is not complete`); for (const x of p.see) if (find(x, concepts) < 0) out.push(`pattern ${p.id}: no single claim in ${x.concept} starts with "${x.claim}"`); }
  for (const m of monuments.list) { src(m.sources, `monument ${m.id}`); if (!ids.has(m.concept)) out.push(`monument ${m.id}: unknown concept`); if (!m.know || !m.said || !m.ask) out.push(`monument ${m.id}: is not complete`); }
  for (const y of symbols.list) { src(y.readings.map(r => r.source), `symbol ${y.id}`); if (y.concept && !ids.has(y.concept)) out.push(`symbol ${y.id}: unknown concept`); }
  for (const r of crossing?.rules ?? []) { if (r.cells.length < 4) out.push(`rule ${r.id}: needs at least four fields`); for (const x of r.cells) { if (!crossing.fields.some(f => f.id === x.field)) out.push(`rule ${r.id}: unknown field ${x.field}`); if (find(x, concepts) < 0) out.push(`rule ${r.id}: no single claim in ${x.concept} starts with "${x.claim}"`); } }
  for (const g of begin.gates) if (find(g.claim, concepts) < 0) out.push(`gate ${g.n}: no single claim starts with "${g.claim.claim}"`);
  return out;
}

// How many rules each pair of fields shares. This is a count of our own table, not of nature.
export function bridges(crossing) { const f = crossing.fields.map(x => x.id), out = []; for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) out.push({ a: f[i], b: f[j], rules: crossing.rules.filter(r => [f[i], f[j]].every(q => r.cells.some(c => c.field === q))).map(r => r.id) }); return out.sort((x, y) => y.rules.length - x.rules.length); }
// The reading map: steps in order, each book taken from the reading list so that its state is always the true one.
export function mapProblems(M, books, concepts) {
  const titles = new Set(books.map(x => x.title)), ids = new Set(concepts.map(c => c.id)), out = [];
  M.list.forEach((s, i) => {
    if (s.n !== i + 1) out.push(`map: step ${s.n} is out of order`);
    if (!s.name || !s.lead || !s.do || !s.ready || !s.books.length) out.push(`map: step ${s.n} is not complete`);
    for (const b of s.books) if (!titles.has(b.title)) out.push(`map: step ${s.n}: "${b.title}" is not in the reading list`);
    for (const c of s.ideas) if (!ids.has(c)) out.push(`map: step ${s.n}: unknown concept ${c}`);
  });
  return out;
}
export const mapWalk = (M, books) => ({ ...M, list: M.list.map(s => ({ ...s, books: s.books.map(b => { const x = books.find(x => x.title === b.title); return { ...b, author: x.author, when: x.when, url: x.url, read: x.read }; }) })) });
// The short name of a source, for the line under a claim. The full reference stays one step away.
export function who(x) {
  if (x.short) return x.short;
  if (x.author === "Wikipedia") return `${x.title} (Wikipedia)`;
  const a = x.author.split(/,? \(?(?:tr\.|translated|eds?\.|edited|after|in) /)[0].replace(/ \(eds?\)$/, "").trim();
  if (/^anonymous/i.test(a)) return x.title.split(/[,(:;]/)[0].trim();
  const p = a.split(", ");
  return p.length > 2 || (p.length === 2 && / and /.test(p[1])) ? `${p[0]} and others` : p[0];
}
