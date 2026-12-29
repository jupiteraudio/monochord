#!/usr/bin/env node
// Lets any AI that speaks MCP ask the almanac. Runs on your computer, reads files only, needs no key and no network.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { decode } from "./decode.mjs";
import { hertz, every, apart } from "./tones.mjs";
import { transduce, answer } from "./transduce.mjs";
import { patterns } from "./patterns.mjs";
import { ask } from "./ask.mjs";
const fold = s => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const GUIDE = `This is an almanac of esoteric ideas, their history and their sources. How to answer with it:
1. Say who claims a thing. Write "Horowitz says", not "it is so".
2. Give the status of each claim. "several" means two sources that do not copy each other. "single" means one witness. "disputed" means sources contradict each other: tell both sides. "none" means no source was found. A status says how well a claim is documented, not whether it is true.
3. Name the source and the place in it. If the almanac has nothing, say so, and keep your own knowledge apart from it.
4. Keep three things apart: what physics carries, what is only moved by octaves, and what a tradition reads as meaning.
5. A pattern is a question to study, not a proof.
6. On healing and health: report what was claimed and what tests found. Do not give treatment advice.
7. Stay neutral. Neither preach nor mock.`;
export function tools(D) {
  const by = Object.fromEntries(D.concepts.map(c => [c.id, c])), cite = s => { const x = D.sources[s.id] ?? {}; return { author: x.author, title: x.title, when: x.when, at: s.at, url: x.url || undefined, witness: x.witness }; };
  const claim = k => ({ text: k.text, status: k.status, sources: k.sources.map(cite), against: k.against.map(cite), note: k.note, links: k.links });
  const pick = q => by[q] ?? D.concepts.find(c => [c.name, ...c.also].some(n => fold(n) === fold(q)));
  const str = d => ({ type: "string", description: d }), num = d => ({ type: "number", description: d }), sch = (properties, required = []) => ({ type: "object", properties, required });
  return [
    { name: "almanac_guide", description: "Read first. How to answer with the almanac, what each status means, and the list of concepts.", inputSchema: sch({}), run: () => ({ guide: GUIDE, status: D.STATUS, concepts: D.concepts.map(c => ({ id: c.id, name: c.name, summary: c.summary })) }) },
    { name: "almanac_ask", description: "Start here for a real question, in English. Returns the best passages with status and sources for and against. It finds, it does not judge: read both sides before you answer, and translate the answer into the person's language.", inputSchema: sch({ question: str("For example: can sound lift a stone?"), limit: num("How many passages, 8 if left out") }, ["question"]), run: ({ question, limit = 8 }) => {
      const x = ask(D, question ?? "", limit); if (!x.words.length) throw Error("Ask with at least one word that carries meaning");
      return { ...x, answers: x.answers.map(({ index, extra, source, sources, score, ...a }) => ({ ...a, match: +score.toFixed(2), ...(a.kind === "claim" ? claim(by[a.concept].claims[index]) : { sources: [...(source ? [source] : []), ...(sources ?? [])].map(id => cite({ id })) }) })), note: x.answers.length ? "A low match means the almanac may not cover this. Say so." : "The almanac holds nothing on this. Say so." }; } },
    { name: "almanac_search", description: "Search concepts, claims, tones, dated events and readings for words. All words must occur.", inputSchema: sch({ query: str("One or more words, in English"), limit: num("Results per group, 8 if left out") }, ["query"]), run: ({ query, limit = 8 }) => {
      const w = fold(query ?? "").split(/\s+/).filter(Boolean); if (!w.length) throw Error("Give at least one word");
      const hit = (...t) => { const s = fold(t.join(" ")); return w.every(x => s.includes(x)); };
      const all = D.concepts.flatMap(c => c.claims.filter(k => hit(c.name, k.text, k.note ?? "", ...[...k.sources, ...k.against].map(s => `${D.sources[s.id]?.author} ${D.sources[s.id]?.title}`))).map(k => ({ concept: c.id, ...claim(k) })));
      const found = { concepts: D.concepts.filter(c => hit(c.name, ...c.also, c.summary)).map(c => ({ id: c.id, name: c.name, summary: c.summary })), claims: all, tones: D.freq.items.filter(x => hit(x.name, x.text)), events: D.time.events.filter(x => hit(x.text, x.when)).map(({ when, text, source }) => ({ when, text, source: cite({ id: source }) })), readings: D.books.list.filter(x => hit(x.title, x.author, x.note ?? "")).map(({ title, author, when, kind, note }) => ({ title, author, when, kind, note })) };
      return Object.fromEntries(Object.entries(found).map(([k, v]) => [k, { total: v.length, shown: v.slice(0, limit) }])); } },
    { name: "almanac_concept", description: "Everything about one concept: etymology, claims with sources for and against, dates, connections.", inputSchema: sch({ concept: str("Id or name, for example resonance") }, ["concept"]), run: ({ concept }) => { const c = pick(concept ?? ""); if (!c) throw Error(`No concept "${concept}". Known: ${Object.keys(by).join(", ")}`); return { ...c, claims: c.claims.map(claim), timeline: (c.timeline ?? []).map(({ when, text, source }) => ({ when, text, source: cite({ id: source }) })), connections: D.edges.filter(e => e.a === c.id || e.b === c.id).map(e => ({ to: e.a === c.id ? e.b : e.a, why: e.why })) }; } },
    { name: "almanac_decode", description: "Read a word, name or number the way traditions do: letter values in Hebrew, Greek or Latin, the total, the sum of its digits, and concepts that carry that number.", inputSchema: sch({ text: str("A word, name or number") }, ["text"]), run: ({ text }) => { const x = decode(String(text ?? "")); if (!x) throw Error("No letters or digits to count"); return { ...x, concepts: D.concepts.filter(c => c.numbers.includes(x.total) || c.numbers.includes(x.root)).map(c => c.id), caution: "Many words share a number. Equal numbers show how a tradition reads, not that two things are the same." }; } },
    { name: "almanac_frequency", description: "One tone among all others: what swings there, and the closest known tones with octaves ignored.", inputSchema: sch({ hz: num("Swings per second, above 0") }, ["hz"]), run: ({ hz }) => { if (!(hz > 0) || !isFinite(hz)) throw Error("Give a number above 0"); const p = D.freq.regions.find(r => hz >= r.from && hz < r.to), o = D.freq.items.filter(x => x.hz && !x.rough).map(x => ({ name: x.name, is: hertz(x.hz), cents: Math.round(Math.abs(apart(x.hz, hz))), source: cite({ id: x.source }) })).sort((a, b) => a.cents - b.cents); return { tone: hertz(hz), period: hz < 1 ? every(hz) : undefined, region: p && { name: p.name, swings: p.swings, body: p.body }, closest: o.slice(0, 6), within_30_cents: o.filter(x => x.cents <= 30).length, expected_by_chance: Math.round(o.length * 30 / 600) }; } },
    { name: "almanac_transduce", description: "Put one rhythm into other bodies: air, water, radio, note, colour, pulse, touch, and the figure it draws on a plate. Each row says whether physics carries it or octaves move it.", inputSchema: sch({ hz: num("Swings per second"), word: str("Or a word: its letter sum becomes the number of Hertz"), plate: { type: "string", enum: ["square", "round"] } }), run: ({ hz, word, plate = "square" }) => { const w = word ? decode(word) : null, f = w ? w.total : hz; if (!(f > 0) || !isFinite(f)) throw Error("Give hz above 0, or a word"); return { from: word ? `${word} = ${f}, by meaning` : undefined, tone: hertz(f), rows: transduce(f).map(({ rgb, hz, ...r }) => r), plate: f >= 40 && f <= 20000 ? { shape: plate, strongest: answer(plate, f).slice(0, 3).map(x => x.m.name), note: "A model of an ideal plate whose lowest tone is 110 Hz, pushed in the middle. Another plate gives another figure." } : undefined }; } },
    { name: "almanac_patterns", description: "Ideas that share rare numbers or sources but are not linked yet, and tones closer than chance would give. Good for finding questions to study.", inputSchema: sch({ concept: str("Only pairs with this concept"), limit: num("How many, 10 if left out") }), run: ({ concept, limit = 10 }) => { const c = concept ? pick(concept) : null; if (concept && !c) throw Error(`No concept "${concept}"`); return patterns(D, { concept: c?.id, limit }); } },
    { name: "almanac_readings", description: "Books and texts to go deeper, by concept or words, with how far each was read for this almanac.", inputSchema: sch({ concept: str("Id or name"), query: str("Words in title or author"), limit: num("How many, 20 if left out") }), run: ({ concept, query, limit = 20 }) => { const c = concept ? pick(concept) : null; if (concept && !c) throw Error(`No concept "${concept}"`); const l = D.books.list.filter(x => (!c || x.concepts.includes(c.id)) && (!query || fold(query).split(/\s+/).every(w => fold(x.title + " " + x.author).includes(w)))); return { reading_states: D.books.reads, total: l.length, shown: l.slice(0, limit) }; } }
  ];
}
export function handle(m, T) {
  const ok = result => ({ jsonrpc: "2.0", id: m.id, result }), no = (code, message) => ({ jsonrpc: "2.0", id: m.id ?? null, error: { code, message } });
  if (m.id === undefined || m.id === null) return null;
  if (m.method === "initialize") return ok({ protocolVersion: m.params?.protocolVersion ?? "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "esoteric-almanac", version: "0.1.0" }, instructions: GUIDE });
  if (m.method === "ping") return ok({});
  if (m.method === "tools/list") return ok({ tools: T.map(({ run, ...t }) => ({ ...t, annotations: { readOnlyHint: true, openWorldHint: false } })) });
  if (m.method === "tools/call") { const t = T.find(x => x.name === m.params?.name); if (!t) return no(-32602, "Unknown tool " + m.params?.name); try { return ok({ content: [{ type: "text", text: JSON.stringify(t.run(m.params.arguments ?? {})) }] }); } catch (e) { return ok({ content: [{ type: "text", text: e.message }], isError: true }); } }
  return no(-32601, "Method not found: " + m.method);
}
// Plain web access on this computer: GET /openapi.json, GET /tools, POST /tools/<name> with a JSON body.
export function openapi(T, url) { return { openapi: "3.1.0", info: { title: "Esoteric almanac", version: "0.1.0", description: GUIDE, license: { name: "Data CC BY-SA 4.0" } }, servers: [{ url }], paths: Object.fromEntries(T.map(t => ["/tools/" + t.name, { post: { operationId: t.name, summary: t.description, requestBody: { content: { "application/json": { schema: t.inputSchema } } }, responses: { 200: { description: "The answer", content: { "application/json": { schema: { type: "object" } } } }, 400: { description: "What was wrong with the question" } } } }])) }; }
function serve(T, port) {
  const url = `http://127.0.0.1:${port}`;
  createServer((q, a) => {
    const send = (code, o) => { a.writeHead(code, { "content-type": "application/json; charset=utf-8" }); a.end(JSON.stringify(o)); }, host = (q.headers.host ?? "").replace(/:\d+$/, "");
    if (host !== "127.0.0.1" && host !== "localhost") return send(403, { error: "Only from this computer" });
    const path = q.url.split("?")[0]; if (path === "/openapi.json") return send(200, openapi(T, url)); if (path === "/tools") return send(200, T.map(({ run, ...t }) => t));
    const t = T.find(x => path === "/tools/" + x.name); if (!t) return send(404, { error: "Unknown address", try: ["/openapi.json", "/tools"] }); if (q.method !== "POST") return send(405, { error: "Use POST with a JSON body" });
    let b = ""; q.on("data", d => { b += d; if (b.length > 1e5) q.destroy(); }); q.on("end", () => { try { send(200, t.run(b ? JSON.parse(b) : {})); } catch (e) { send(400, { error: e.message }); } });
  }).listen(port, "127.0.0.1", () => console.error(`Almanac at ${url}/openapi.json`));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const T = tools(JSON.parse(readFileSync(new URL("../dist/almanac.json", import.meta.url), "utf8"))), [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "--http") serve(T, +rest[0] || 8787);
  else if (cmd) { const t = T.find(x => x.name === "almanac_" + cmd); if (!t) { console.error("Try: " + T.map(x => x.name.slice(8)).join(", ")); process.exit(1); } const key = Object.keys(t.inputSchema.properties)[0], v = rest.join(" "); try { console.log(JSON.stringify(t.run(v.startsWith("{") ? JSON.parse(v) : v ? { [key]: t.inputSchema.properties[key].type === "number" ? +v : v } : {}), null, 2)); } catch (e) { console.error(e.message); process.exit(1); } }
  else { let buf = ""; process.stdin.setEncoding("utf8"); process.stdin.on("data", d => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!l) continue; let r; try { r = handle(JSON.parse(l), T); } catch { r = { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }; } if (r) process.stdout.write(JSON.stringify(r) + "\n"); } }); }
}
