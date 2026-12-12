// Fails on any class the design system forbids, in the components and the viewer previews.
// The theme already removes off-system type, weight, shadow and radius classes from apps;
// this also covers what Tailwind cannot lock: arbitrary values, black and white, the spacing steps,
// durations, easing and dark: overrides.
// Run: node scripts/lint.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SPACE = new Set(["0", "1", "2", "3", "4", "6", "8", "12", "px"]);
const spacing = /(?:^|[\s"'`:])-?(p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y)-([0-9.]+|px|\[[^\]]+\])(?=[\s"'`]|$)/g;
const rules = [
  [/(?:^|[\s"'`:])text-(xs|sm|base|lg|[2-9]?xl)(?=[\s"'`]|$)/g, "off the type scale: use text-label, text-body, text-heading or text-display"],
  [/(?:^|[\s"'`:])font-(thin|extralight|light|medium|bold|extrabold|black)(?=[\s"'`]|$)/g, "weights are font-normal and font-semibold only"],
  [/(?:^|[\s"'`:])(shadow|drop-shadow|inset-shadow|text-shadow)-(2xs|xs|sm|md|lg|xl|2xl|inner)(?=[\s"'`]|$)/g, "shadow-float is the only shadow"],
  [/(?:^|[\s"'`:])rounded(-[trblse]{1,2})?(-(xs|md|2xl|3xl|4xl|\[[^\]]+\]))?(?=[\s"'`]|$)/g, "radius is rounded-sm, rounded-lg, rounded-xl or rounded-full"],
  [/(?:^|[\s"'`:])duration-(?!100(?=[\s"'`]|$)|200(?=[\s"'`]|$))\S+/g, "durations are duration-100 (press) and duration-200 (enter and exit)"],
  [/(?:^|[\s"'`:])ease-(in|in-out|linear)(?=[\s"'`]|$)/g, "motion uses ease-out"],
  [/(?:^|[\s"'`])dark:\S+/g, "no dark: overrides: tokens carry both themes"],
  [/(?:^|[\s"'`:])(text|font|leading|tracking|shadow|drop-shadow|inset-shadow|bg|border(?:-[trblxyse])?|ring|ring-offset|outline|divide|fill|stroke|from|via|to|decoration|caret|accent|placeholder)-\[[^\]]+\](?:\/\S+)?(?=[\s"'`]|$)/g, "no arbitrary type, colour or shadow values: use a token"],
  [/(?:^|[\s"'`:])(?:text|bg|border(?:-[trblxyse])?|ring|ring-offset|outline|divide|fill|stroke|from|via|to|decoration|caret|accent|placeholder|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe)-\d+(?:\/\S+)?(?=[\s"'`]|$)/g, "no Tailwind palette colours: use a colour token"],
  [/(?:^|[\s"'`:])(?!bg-black\/\d+(?=[\s"'`]|$))(?:text|bg|border(?:-[trblxyse])?|ring|ring-offset|outline|divide|fill|stroke|from|via|to|decoration|caret|accent|placeholder|shadow)-(?:black|white)(?:\/\S+)?(?=[\s"'`]|$)/g, "no black or white: use a colour token (the one exception is the dialog scrim, bg-black/30)"],
];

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
    const at = `${relative(ROOT, file)}:${i + 1}`;
    for (const [re, why] of rules) for (const m of line.matchAll(re)) problems.push(`${at}  ${m[0].trim().replace(/^["'`:]/, "")}  ${why}`);
    for (const m of line.matchAll(spacing)) {
      // rounded-rect hairline nudges like -mx-1 are fine; anything off the 4px steps is not
      if (!SPACE.has(m[2])) problems.push(`${at}  ${m[0].trim()}  spacing steps are 1, 2, 3, 4, 6, 8, 12`);
    }
  });
}
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} forbidden class${problems.length === 1 ? "" : "es"}. See DESIGN.md, "In code".`);
  process.exit(1);
}
console.log(`Lint: ${files.length} files, no forbidden classes.`);
