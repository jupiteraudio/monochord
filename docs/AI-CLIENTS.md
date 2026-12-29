# Use the almanac from an AI

Online, with nothing to install: [llms.txt](https://jupiteraudio.github.io/monochord/llms.txt) says how to answer and lists the concepts. [almanac.json](https://jupiteraudio.github.io/monochord/almanac.json) holds all the data.

The almanac holds knowledge in a form that a program can read: claims, sources for and against, a status for each, tones, dates and readings. An AI can ask it and answer with sources instead of from memory.

## An AI on your own computer (MCP)

Needs Node 20 or newer. Nothing to install, no key, no network. The server only reads.

Claude Code:

```
claude mcp add monochord -- node /path/to/monochord/tools/almanac-mcp.mjs
```

Claude Desktop and most other clients, in their MCP settings:

```json
{ "mcpServers": { "monochord": { "command": "node", "args": ["/path/to/monochord/tools/almanac-mcp.mjs"] } } }
```

| Tool | What it answers |
|---|---|
| `almanac_guide` | How to answer with the almanac, and the list of concepts |
| `almanac_ask` | A plain question in English, for example "can sound lift a stone?" |
| `almanac_search` | Where a word occurs, in claims, tones, events and readings |
| `almanac_concept` | Everything about one idea, with both sides |
| `almanac_decode` | A word, name or number the way traditions count it |
| `almanac_frequency` | One tone, its neighbours, and what chance would give |
| `almanac_transduce` | The same rhythm in air, water, light, touch and on a plate |
| `almanac_harmonise` | Measures of any kind, tuned with the least change, and read four ways |
| `almanac_patterns` | Ideas that share something and are not linked yet |
| `almanac_readings` | What to read, and how far it was read here |

## From a terminal

The same tools work without any AI:

```
node tools/almanac-mcp.mjs ask can sound lift a stone
node tools/almanac-mcp.mjs concept levitation
node tools/almanac-mcp.mjs transduce '{"word":"love"}'
```

## Over HTTP on your own computer

```
node tools/almanac-mcp.mjs --http 8787
```

`http://127.0.0.1:8787/openapi.json` describes every tool. Ask with `POST /tools/almanac_ask` and `{"question":"..."}`. The server answers only this computer.

## Any other AI

`npm run build` writes plain files next to the page:

- `dist/llms.txt`: the whole almanac as text. Attach it to a chat with any AI.
- `dist/ai/<concept>.md`: one short page for each idea, with sources and connections. Also `frequencies.md`, `timeline.md` and `readings.md`.
- `dist/almanac.json`: all data, for programs.

Once the site has a public address, an AI that can open web pages can read all of this there. The page itself points to it.

## What it will not do

It holds no book texts, only short statements in our own words with the place to look. It gives no health advice. A status says how well a claim is documented, not whether it is true.
