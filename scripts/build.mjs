// Builds everything generated from the two sources of truth:
//   tokens.json -> registry.json (theme item) and viewer/project/tokens.json
//   DESIGN.md   -> viewer/project/README.md (the viewer shows the name itself, so the title is dropped)
// Run: node scripts/build.mjs        Check only (CI): node scripts/build.mjs --check
import { readFileSync, writeFileSync } from "node:fs";

const REPO = "keaganluttrell/design-system";
const check = process.argv.includes("--check");
const tokens = JSON.parse(readFileSync("tokens.json", "utf8"));

const resolve = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);
const light = {}, dark = {}, theme = {};
for (const t of tokens.color.tokens) {
  const v = typeof t.value === "string" ? { light: t.value, dark: t.value } : t.value;
  light[t.name] = resolve(v.light);
  dark[t.name] = resolve(v.dark ?? v.light);
  theme[`color-${t.name}`] = `var(--${t.name})`;
}
const radius = Object.fromEntries(tokens.radius.tokens.map((t) => [t.name, t.value]));
light.radius = radius.radius;
theme["radius-sm"] = radius["radius-sm"];
theme["radius-xl"] = radius["radius-xl"];
for (const t of tokens.shadow.tokens) {
  // raw value lives outside Tailwind's --shadow-* namespace, so it never becomes a utility of its own
  const raw = t.name.replace(/^shadow-(.+)$/, "$1-shadow");
  light[raw] = t.value.light;
  dark[raw] = t.value.dark;
  theme[t.name] = `var(--${raw})`;
}
theme["ease-out"] = tokens.easing.tokens.find((t) => t.name === "ease-out").value;

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "keagan-design-system",
  homepage: `https://github.com/${REPO}`,
  items: [
    {
      name: "app-defaults",
      type: "registry:item",
      title: "Keagan app defaults",
      // The theme and font are installed after this, as their own step: when shadcn installs them in the same
      // tree as its components, its default cssVars and font overwrite theirs (tested with shadcn 4.24.1).
      description: "The core 12 components and DESIGN.md. Install theme and font-inter after it.",
      registryDependencies: [
        "button", "input", "field", "select", "checkbox", "switch",
        "dialog", "dropdown-menu", "popover", "table", "tabs", "skeleton",
      ],
      files: [{ path: "DESIGN.md", type: "registry:file", target: "~/DESIGN.md" }],
    },
    {
      name: "theme",
      type: "registry:theme",
      title: "Keagan theme",
      description: `Colours, radius, shadow and easing from tokens.json (v${tokens.version}).`,
      cssVars: { theme, light, dark },
      css: { "@layer base": { body: { "font-variant-numeric": "tabular-nums" } } },
    },
    {
      name: "font-inter",
      type: "registry:font",
      title: "Inter",
      description: "Inter, self-hosted: next/font in Next.js, Fontsource elsewhere.",
      font: {
        family: "'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif",
        provider: "google",
        import: "Inter",
        variable: "--font-sans",
        subsets: ["latin"],
        dependency: "@fontsource-variable/inter",
      },
    },
  ],
};

const outputs = {
  "registry.json": JSON.stringify(registry, null, 2) + "\n",
  "viewer/project/tokens.json": JSON.stringify(tokens, null, 1) + "\n",
  "viewer/project/README.md": readFileSync("DESIGN.md", "utf8").replace(/^# .*\n+/, ""),
};
let stale = [];
for (const [path, text] of Object.entries(outputs)) {
  let current = null;
  try { current = readFileSync(path, "utf8"); } catch {}
  if (current === text) continue;
  if (check) stale.push(path);
  else writeFileSync(path, text);
}
if (stale.length) {
  console.error(`Out of date, run node scripts/build.mjs: ${stale.join(", ")}`);
  process.exit(1);
}
console.log(check ? "Generated files are up to date." : "Built registry.json and the viewer files.");
