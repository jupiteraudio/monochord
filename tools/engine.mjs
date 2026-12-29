// Pure functions shared by the build, the checks and the tests.
export const STATUS = {
  several:  ["Several witnesses", "At least two sources that do not copy each other say it."],
  repeated: ["Repeated", "Several sources say it, but they go back to one witness."],
  single:   ["Single witness", "One witness so far. A second one is wanted."],
  disputed: ["Disputed", "Sources contradict each other. Both sides are shown."],
  none:     ["No source found", "Often said, but no source read so far supports it."]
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
    for (const k of c.claims || []) {
      for (const s of [...k.sources, ...k.against]) if (!sources[s.id]) at(`unknown source ${s.id}`);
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
