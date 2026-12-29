# Contributing

The most useful thing you can add is a **second witness** for a claim that has only one.

## Add a source

1. Add the work to `data/sources.json`: `id`, `author`, `title`, `year`, `when`, `kind`, `rights`, `url`, `witness`.
2. `witness` names the independent line of transmission. If your book takes the statement from an author already listed, use that author's witness.
3. Cite it in the claim: `{ "id": "your-source", "at": "chapter or page" }`. If only this one statement depends on someone else, add `"witness": "..."` to the citation.

## Dispute a claim

Add your source to the claim's `against` list and say in `at` what it states instead. Do not delete the claim.

## Add a concept

Copy a file in `data/concepts/`. Every root chain, date and claim needs a source. If you do not know, write that in `roots_note`.

## Add an event to the timeline

Add it to `events` in `data/timeline.json`: `year` (negative before year 1), `when` as readers see it, `lane` (`wider` or `esoteric`), one plain sentence, and a `source`. If it belongs to a concept, add it to that concept's `timeline` instead.

## Rules

- Only cite copies you may lawfully read: bought, borrowed, open access or public domain. A scan passed on or found online can point you to a source, but is not one.
- Say it in your own words. Quotations are short and marked.
- Give the original script, a transliteration and a gloss for old words.
- Label AI translations and readings as drafts.
- No links to pirated copies, and none to racist or antisemitic book collections. Cover that history through historians and critical editions.
- Source Library translations are CC BY-NC-SA: cite and link them, do not copy them in.
- Run `npm test` and `npm run build` before you open a pull request.
