# Use the almanac from an AI

The almanac holds knowledge in a form that a program can read: claims, sources for and against, a status for each, tones, dates and readings. An AI can ask it and answer with sources instead of from memory.

## An AI on your own computer (MCP)

Needs Node 20 or newer. Nothing to install, no key, no network. The server only reads.

Claude Code:

```
claude mcp add almanac -- node /path/to/esoteric-almanac/tools/almanac-mcp.mjs
```

Claude Desktop and most other clients, in their MCP settings:

```json
{ "mcpServers": { "almanac": { "command": "node", "args": ["/path/to/esoteric-almanac/tools/almanac-mcp.mjs"] } } }
```

| Tool | What it answers |
|---|---|
| `almanac_guide` | How to answer with the almanac, and the list of concepts |
| `almanac_search` | Where a word occurs, in claims, tones, events and readings |
| `almanac_concept` | Everything about one idea, with both sides |
| `almanac_decode` | A word, name or number the way traditions count it |
| `almanac_frequency` | One tone, its neighbours, and what chance would give |
| `almanac_transduce` | The same rhythm in air, water, light, touch and on a plate |
| `almanac_patterns` | Ideas that share something and are not linked yet |
| `almanac_readings` | What to read, and how far it was read here |

## Any other AI

`npm run build` writes two plain files next to the page. `dist/llms.txt` is the whole almanac as text: attach it to a chat with any AI. `dist/almanac.json` is the full data, for programs. Once the site has a public address, an AI that can open web pages can read both there.

## What it will not do

It holds no book texts, only short statements in our own words with the place to look. It gives no health advice. A status says how well a claim is documented, not whether it is true.
