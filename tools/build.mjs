// node tools/build.mjs : checks the data and writes the whole site to dist/index.html
import { readFileSync as rd, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { decode } from "./decode.mjs";
import { STATUS, status, edges, problems, chronicle, timeProblems, decoderProblems, frequencyProblems, library, readingProblems } from "./engine.mjs";
const root = new URL("..", import.meta.url).pathname, json = f => JSON.parse(rd(root + f, "utf8"));
const sources = Object.fromEntries(json("data/sources.json").map(s => [s.id, s]));
const concepts = readdirSync(root + "data/concepts").filter(f => f.endsWith(".json")).sort().map(f => json("data/concepts/" + f));
const decoder = json("data/decoder.json"), freq = json("data/frequencies.json"), R = json("data/readings.json");
const T = json("data/timeline.json"), bad = [...readingProblems(R, T, concepts), ...frequencyProblems(freq, sources), ...decoderProblems(decoder, concepts, sources, decode), ...problems(concepts, sources), ...timeProblems(T, concepts, sources)];
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
for (const c of concepts) for (const k of c.claims) k.status = status(k, sources);
const data = JSON.stringify({ concepts, sources, edges: edges(concepts), STATUS, decoder, freq, books: { note: R.note, reads: R.reads, list: library(R, T, concepts, sources) }, time: { note: T.note, note_source: T.note_source, eras: T.eras, regions: T.regions, events: chronicle(T, concepts) } }).replace(/</g, "\\u003c");
mkdirSync(root + "dist", { recursive: true });
writeFileSync(root + "dist/index.html", rd(root + "src/index.html", "utf8").replace("/*DECODE*/", () => (rd(root + "tools/decode.mjs", "utf8") + rd(root + "tools/tones.mjs", "utf8")).replace(/^export /gm, "")).replace("/*DATA*/null", () => data));
console.log(`${concepts.length} concepts, ${concepts.flatMap(c => c.claims).length} claims, ${Object.keys(sources).length} sources, ${chronicle(T, concepts).length} dated events`);
