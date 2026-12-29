// node tools/build.mjs : checks the data and writes the whole site to dist/index.html
import { readFileSync as rd, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { STATUS, status, edges, problems } from "./engine.mjs";
const root = new URL("..", import.meta.url).pathname, json = f => JSON.parse(rd(root + f, "utf8"));
const sources = Object.fromEntries(json("data/sources.json").map(s => [s.id, s]));
const concepts = readdirSync(root + "data/concepts").filter(f => f.endsWith(".json")).sort().map(f => json("data/concepts/" + f));
const bad = problems(concepts, sources);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
for (const c of concepts) for (const k of c.claims) k.status = status(k, sources);
const data = JSON.stringify({ concepts, sources, edges: edges(concepts), STATUS }).replace(/</g, "\\u003c");
mkdirSync(root + "dist", { recursive: true });
writeFileSync(root + "dist/index.html", rd(root + "src/index.html", "utf8").replace("/*DATA*/null", () => data));
console.log(`${concepts.length} concepts, ${concepts.flatMap(c => c.claims).length} claims, ${Object.keys(sources).length} sources`);
