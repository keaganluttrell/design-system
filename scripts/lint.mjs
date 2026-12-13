// Fails on any class the design system forbids, in the components and the viewer previews.
// Apps run the same rules through ESLint (eslint.design.js): `restrict` comes from there.
// Apps also get no-unknown-classes, which reads the installed theme and so reports every
// off-system Tailwind default; this repo has no app theme to read, so it lists those here.
// Run: node scripts/lint.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { restrict } from "../eslint.design.js";

const ROOT = resolve(import.meta.dirname, "..");
const V = "^(?:[^:\\s]+:)*";
const PALETTE = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe";
const locked = [
  { pattern: `${V}text-(?:xs|sm|base|lg|[2-9]?xl)$`, message: "Off the type scale: use text-label, text-body, text-heading or text-display." },
  { pattern: `${V}font-(?:thin|extralight|light|medium|bold|extrabold|black)$`, message: "Weights are font-normal and font-semibold only." },
  { pattern: `${V}(?:shadow|drop-shadow|inset-shadow|text-shadow)-(?:2xs|xs|sm|md|lg|xl|2xl|inner)$`, message: "shadow-float is the only shadow." },
  { pattern: `${V}rounded(?:-[trblse]{1,2})?-(?:xs|md|2xl|3xl|4xl|\\[[^\\]]+\\])$`, message: "Radius is rounded-sm, rounded-lg, rounded-xl or rounded-full." },
  { pattern: `${V}\\S+-(?:${PALETTE})-\\d+(?:/\\S+)?$`, message: "No Tailwind palette colours: use a colour token." },
];
const rules = [...locked, ...restrict].map((r) => ({ re: new RegExp(r.pattern), message: r.message }));

const files = [
  ...readdirSync(join(ROOT, "components/ui")).filter((f) => f.endsWith(".tsx")).map((f) => join(ROOT, "components/ui", f)),
  ...readdirSync(join(ROOT, "viewer/project/components"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "Cover")
    .map((d) => join(ROOT, "viewer/project/components", d.name, "preview.html")),
];

const problems = [];
for (const file of files) {
  let text;
  try { text = readFileSync(file, "utf8"); } catch { continue; }
  text.split("\n").forEach((line, i) => {
    // Every word in the line is a candidate class; only words that look like a forbidden class match.
    for (const word of line.split(/[\s"'`,(){}]+/)) {
      const hit = rules.find((r) => r.re.test(word));
      if (hit) problems.push(`${relative(ROOT, file)}:${i + 1}  ${word}  ${hit.message}`);
    }
  });
}
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} forbidden class${problems.length === 1 ? "" : "es"}. See DESIGN.md, "In code".`);
  process.exit(1);
}
console.log(`Lint: ${files.length} files, no forbidden classes.`);
