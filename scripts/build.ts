import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import chokidar from "chokidar";

/**
 * Reads tokens.json and generates three files in dist/:
 *   - tokens.css          CSS custom properties (:root { --color-primary: ... })
 *   - tailwind.tokens.js  a Tailwind theme fragment to spread into your config
 *   - tokens.ts           the raw values plus a type per group
 *
 * Run once with `npm run build`, or `npm run watch` to rebuild on save.
 */

type Tokens = Record<string, Record<string, string>>;

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const SOURCE = join(root, "tokens.json");
const OUT = join(root, "dist");

// which token group maps to which Tailwind theme key
const TAILWIND_KEY: Record<string, string> = {
  color: "colors",
  space: "spacing",
  radius: "borderRadius",
  font: "fontFamily",
  text: "fontSize",
};

function readTokens(): Tokens {
  return JSON.parse(readFileSync(SOURCE, "utf8"));
}

function writeCss(tokens: Tokens) {
  const lines: string[] = [":root {"];
  for (const [group, entries] of Object.entries(tokens)) {
    for (const [name, value] of Object.entries(entries)) {
      lines.push(`  --${group}-${name}: ${value};`);
    }
  }
  lines.push("}", "");
  writeFileSync(join(OUT, "tokens.css"), lines.join("\n"));
}

function writeTailwind(tokens: Tokens) {
  const extend: Record<string, Record<string, string>> = {};
  for (const [group, entries] of Object.entries(tokens)) {
    extend[TAILWIND_KEY[group] ?? group] = { ...entries };
  }
  const body = JSON.stringify({ theme: { extend } }, null, 2);
  writeFileSync(
    join(OUT, "tailwind.tokens.js"),
    `// Generated from tokens.json — do not edit by hand.\nexport default ${body};\n`,
  );
}

function writeTypes(tokens: Tokens) {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const types = Object.keys(tokens)
    .map((g) => `export type ${cap(g)}Token = keyof typeof tokens[${JSON.stringify(g)}];`)
    .join("\n");
  writeFileSync(
    join(OUT, "tokens.ts"),
    `// Generated from tokens.json — do not edit by hand.\n` +
      `export const tokens = ${JSON.stringify(tokens, null, 2)} as const;\n\n${types}\n`,
  );
}

function build() {
  const tokens = readTokens();
  mkdirSync(OUT, { recursive: true });
  writeCss(tokens);
  writeTailwind(tokens);
  writeTypes(tokens);
  const count = Object.values(tokens).reduce((n, g) => n + Object.keys(g).length, 0);
  console.log(`Built ${count} tokens -> dist/ (tokens.css, tailwind.tokens.js, tokens.ts)`);
}

build();

if (process.argv.includes("--watch")) {
  console.log("Watching tokens.json for changes…");
  chokidar.watch(SOURCE).on("change", () => {
    try {
      build();
    } catch (err) {
      console.error("Build failed:", (err as Error).message);
    }
  });
}
