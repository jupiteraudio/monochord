# Esoteric almanac

*Working title.* A free, open-source map of esoteric ideas: where a concept comes from, how its name travelled between languages, what it connects to, and who says so.

This is a first prototype: eleven concepts of sacred geometry, the music of the spheres, and the frame they are read in, Western esotericism: 52 claims, 85 sources. The thinking behind it is in `docs/FOUNDATION.md`.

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

## Licence

Code: AGPL-3.0-or-later (`LICENSE`). Content in `data/`: CC BY-SA 4.0 (`data/LICENSE`).

## Timeline

The page also has a timeline: 12 periods and 92 dated events, from the first drawings to today, in two lanes (the wider world and esoteric currents). General events are in `data/timeline.json`; the history of every concept joins in by itself. Every period has a definition, an overview and up to four people, ideas and things made, from all parts of the world. The build refuses a fifth. The dates of the periods are ours.
