# design-tokens-pipeline

Keep your design tokens in one place and let everything else read from it. Edit
`tokens.json` and this generates matching CSS custom properties, a Tailwind theme
fragment, and TypeScript types — all from the same source of truth.

**One file in, three files out:**

```
tokens.json  ──▶  dist/tokens.css          (:root { --color-primary: #4c8cf2 })
             ──▶  dist/tailwind.tokens.js   (theme.extend for tailwind.config)
             ──▶  dist/tokens.ts            (typed values + a type per group)
```

## Prerequisites

- Node 20 or newer

## Install

```bash
npm install
npm run build     # generate once
npm run watch     # rebuild on every save to tokens.json
```

## The token schema

`tokens.json` is a flat set of named groups. Each group is a map of name → value:

```json
{
  "color":  { "primary": "#4c8cf2", "bg": "#0d0f16" },
  "space":  { "sm": "8px", "md": "16px" },
  "radius": { "md": "10px" },
  "font":   { "sans": "system-ui, sans-serif" },
  "text":   { "base": "1rem", "lg": "1.25rem" }
}
```

- **CSS** names become `--<group>-<name>` (e.g. `--color-primary`).
- **Tailwind** groups map to theme keys: `color → colors`, `space → spacing`,
  `radius → borderRadius`, `font → fontFamily`, `text → fontSize`. Unknown groups
  pass through under their own name.
- **TypeScript** gets `tokens` as a `const` plus a `…Token` union per group
  (e.g. `ColorToken`).

## Using the output

CSS:

```css
@import "./dist/tokens.css";
.button { background: var(--color-primary); border-radius: var(--radius-md); }
```

Tailwind (see `tailwind.config.example.js`):

```js
import tokens from "./dist/tailwind.tokens.js";
export default { theme: { extend: tokens.theme.extend } };
```

TypeScript:

```ts
import { tokens, type ColorToken } from "./dist/tokens.ts";
const c: ColorToken = "primary";
console.log(tokens.color[c]);
```

## Config

| What | Where | Notes |
| --- | --- | --- |
| Your tokens | `tokens.json` | The single source of truth. |
| Group → Tailwind mapping | `TAILWIND_KEY` in `scripts/build.ts` | Add mappings for new groups. |
| Output folder | `OUT` in `scripts/build.ts` | Defaults to `dist/`. |

## Fork this

1. Replace the values in `tokens.json` with your own.
2. Add a new group (say `shadow`) — it works immediately; add a `TAILWIND_KEY`
   entry if you want it mapped to a specific Tailwind key.
3. Wire `npm run watch` into your dev process so tokens rebuild as you edit.

## License

MIT — see [LICENSE](LICENSE).
