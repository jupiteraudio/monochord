# Monochord

**Open it: https://jupiteraudio.github.io/monochord/**

A free, open-source map of esoteric ideas: where a concept comes from, how its name travelled between languages, what it connects to, and who says so.

It starts slowly for newcomers: **seven gates** with something to do at each one, seven **paths** through the sources, and every idea explained in plain words with a question to take away. **Shared laws** follow eleven rules through mathematics, physics, chemistry, life, music and old teachings. **Patterns** show what returns, why it might, and how to test it. **Symbols** and **monuments** keep what is known apart from what is said.

Then there are the tools and lists. The **decoder** reads a word, a name or a number the way different traditions do. The **frequencies** follow one key, Hertz, from galaxies through the human body to light. The **monitor** plays a tone, draws its figure in sand and shows the same rhythm in other bodies. **Harmonise** takes measures of any kind, or a 3D model, and tunes them with the least change. It also works out a room: how sound runs through its plan, how long it rings and what its walls need. The **concepts** say where an idea comes from, in six themes built on the quadrivium. The **timeline** says when. The **readings** list what to read, by period, concept, place, kind and reading state. This is a first prototype: 97 concepts, 1102 claims, 729 sources. The thinking behind it is in `docs/FOUNDATION.md`.

## The name

A monochord is one string over a movable bridge. With it the Greek theorists measured how length and tone belong together. Robert Fludd drew the whole universe as a monochord: one string, fixed above to spirit and below to matter. This project does the same work with any input: it measures, compares and tunes.

It has nothing to do with the chord plugin of the same name by Orph Audio.

## Where it is going

The goal is to harmonise any input, so that it can resonate at the frequency it needs for its purpose. The almanac is the knowledge under that. A first version for measures and 3D models works, on the page and with `node tools/harmonise.mjs 120 75 40`. What is still missing is in `docs/GOAL.md`.

## Principles

1. **Every claim has a source.** Work, edition and place, with a link where possible.
2. **Witnesses are counted, not books.** Ten books that copy one author are one witness.
3. **A status is not a truth value.** It says how well a statement is documented.
4. **Roots matter.** Original scripts are shown. Reconstructed forms are marked `*`, and an unknown origin is called unknown.
5. **AI drafts are labelled.** A person who knows the language or the source has to check them.
6. **No books in this repository.** No files, no full texts, no long passages. Works still in copyright are only read from lawful copies.

## Status of a claim

| Status | Meaning |
|---|---|
| Several witnesses | At least two sources that do not copy each other say it |
| Repeated | Several sources say it, but they go back to one witness |
| Single witness | One witness so far, a second one is wanted |
| Disputed | Sources contradict each other, both sides are shown |
| No source found | Often said, but no source read so far supports it |

The status is never typed in by hand. `tools/engine.mjs` works it out from the sources.

## Run it

Needs Node 20 or newer, nothing to install.

```
npm test         # checks the rules
npm run build    # checks the data and writes dist/index.html
```

Open `dist/index.html` in a browser.

## Where things are

- `data/concepts/*.json`: one file per concept
- `data/sources.json`: every source, with its witness and its rights
- `tools/engine.mjs`: status rules, connections and data checks
- `src/index.html`: the site
- `CONTRIBUTING.md`: how to add a source or a concept

## Known gaps

- Most claims have a single witness.
- "Equilateral triangle" and "Platonic solids" have no etymology yet.
- One source (Schoot, on the term "golden section") was read only as a search excerpt.
- Everything was drafted by an AI and still needs a human check.

## Decoder

`tools/decode.mjs` does the arithmetic (Hebrew, Greek and Latin letters, digit sums, doubling circuits in any base) and the build copies it into the page. `data/decoder.json` holds the word list, the known readings of single numbers and the notes on method, each with its source. The decoder shows what a system says and who uses it. It does not take sides: supporters and critics are both listed as sources. The word list was fixed before counting and holds opposites on purpose.

## Frequencies

`data/frequencies.json` holds eight regions, what swings in each, what the body does there, and the tones that traditions have given meaning. `tools/tones.mjs` folds any frequency by octaves and compares it with the others, next to what chance would give. The pairs under 'As above, so below' are sorted by what joins them: a cause, the same mathematics, or a likeness told by someone. The build refuses a pair that does not say where the likeness ends.

## Licence

Code: AGPL-3.0-or-later (`LICENSE`). `src/vendor/`: MIT, Don Cross. Content in `data/`: CC BY-SA 4.0 (`data/LICENSE`).

## Timeline

The page also has a timeline: 12 periods and 154 dated events, from the first drawings to today, in two lanes (the wider world and esoteric currents). General events are in `data/timeline.json`; the history of every concept joins in by itself. Every period has a definition, an overview and up to four people, ideas and things made, from all parts of the world. The build refuses a fifth. The dates of the periods are ours.

## The site

GitHub Pages serves the branch `gh-pages`. `sh tools/publish.sh` builds, tests and updates it.

## Sky

`tools/sky.mjs` holds the sums, `src/sky.js` the page. Positions come from [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross (MIT, `src/vendor/`). Chiron and the far dwarf planets start from JPL orbits and are moved by gravity; the orbit of Ceres was worked out with the Swiss Ephemeris (Astrodienst, AGPL). Checked against the Swiss Ephemeris on 400 moments from 1800 to 2050: Sun, Moon and planets within 0.006 degree, ten house systems within 0.001. What the systems say about a chart is a teaching and is kept apart from the astronomy.

`tools/chart.mjs` reads a birth chart: every line names its rule and its source, and the page says how many births share it. What the old books say about illness, loss and death stands apart, with its system and a way to see it; no year of death is worked out. A blind test puts the real portrait among four random ones.

## Monitor

`src/monitor.js` is the live part, `tools/transduce.mjs` the arithmetic. A tone, a word, a sound file or the microphone draws a figure on a model plate. The table below it keeps three things apart: what physics carries, what octaves move, and what a tradition reads as meaning. The figures are a model of an ideal plate, and the round one is simplified. The microphone and the phone's motor need the page to have its own address. iPhones do not let any website use the motor.

Below the plate are fourteen experiments: `src/bench.js` draws them, `tools/simulate.mjs` holds their physics and is tested. What is still missing is in `docs/QUEUE.md`.

## For AIs

`tools/almanac-mcp.mjs` answers questions from any AI that speaks MCP. `dist/almanac.json` and `dist/llms.txt` serve the others. See `docs/AI-CLIENTS.md`. `tools/patterns.mjs` looks for ideas that share rare numbers or sources and are not linked yet.

Our own questions, with what failed as well: [docs/OWN-QUERIES.md](docs/OWN-QUERIES.md).

