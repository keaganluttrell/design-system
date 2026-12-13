// Builds everything generated from the sources of truth:
//   tokens.json + components/ui/*.tsx -> registry.json (theme, font-inter, app-defaults)
//   tokens.json                       -> viewer/project/tokens.json
//   DESIGN.md                         -> viewer/project/README.md (the viewer shows the name itself, so the title is dropped)
//                                        and each component's viewer/project/components/<Name>/README.md
//   components/ui/*.tsx + previews    -> viewer/project/components/bundle.js and bundle.css (the same components apps get)
// Run: node scripts/build.mjs        Check only (CI): node scripts/build.mjs --check
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import * as esbuild from "esbuild";

const REPO = "keaganluttrell/design-system";
const ROOT = resolve(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const tokens = JSON.parse(read("tokens.json"));
const list = (family) => Object.fromEntries(tokens[family].tokens.map((t) => [t.name, t.value]));

// Inter's x-height / em, read from its font file (sxHeight 1118 / unitsPerEm 2048).
// font-size-adjust scales any fallback font to the same x-height, so text barely
// changes width while Inter loads; Inter itself renders unchanged.
const INTER_ASPECT = "0.546";

// ---- theme ---------------------------------------------------------------
const resolveRef = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);
const light = {}, dark = {}, theme = {};
for (const t of tokens.color.tokens) {
  const v = typeof t.value === "string" ? { light: t.value, dark: t.value } : t.value;
  light[t.name] = resolveRef(v.light);
  dark[t.name] = resolveRef(v.dark ?? v.light);
  theme[`color-${t.name}`] = `var(--${t.name})`;
}
const radius = list("radius");
const size = list("size");
light.radius = radius.radius;
light.control = size.control;
for (const t of tokens.shadow.tokens) {
  // raw value lives outside Tailwind's --shadow-* namespace, so it never becomes a utility of its own
  const raw = t.name.replace(/^shadow-(.+)$/, "$1-shadow");
  light[raw] = t.value.light;
  dark[raw] = t.value.dark;
}

// The type scale: one Tailwind class per size in tokens.json (text-label, text-body, ...).
const textStyles = {};
for (const s of tokens.type.groups.flatMap((g) => g.styles)) {
  const name = s.name.replace(/-strong$/, "");
  textStyles[`text-${name}`] = s.fontSize;
  textStyles[`text-${name}--line-height`] = s.lineHeight;
}
const weights = [...new Set(tokens.type.groups.flatMap((g) => g.styles.map((s) => s.fontWeight)))];
const weightName = { 400: "normal", 600: "semibold" };

// Lock: every Tailwind default outside the system is set to `initial`, so classes like
// text-sm, font-medium, shadow-md, rounded-md or bg-red-500 do not exist and cannot creep in.
// Black and white stay: the dialog scrim is bg-black/30.
// Keys are set one by one, not as namespace resets: shadcn writes new keys after existing
// ones, so a reset like --radius-*: initial would also wipe the allowed values.
const twTheme = readFileSync(join(ROOT, "node_modules/tailwindcss/theme.css"), "utf8");
const defaults = [
  ...twTheme.matchAll(/^\s*--((?:text|font-weight|radius|shadow|inset-shadow|drop-shadow|text-shadow)-[a-z0-9]+(?:--[a-z-]+)?):/gm),
  ...twTheme.matchAll(/^\s*--(color-[a-z]+-\d+):/gm),
].map((m) => m[1]);
const allowed = new Set([
  ...Object.keys(textStyles),
  ...weights.map((w) => `font-weight-${weightName[w]}`),
  "radius-sm", "radius-lg", "radius-xl",
]);
const lock = Object.fromEntries(defaults.filter((k) => !allowed.has(k)).map((k) => [k, "initial"]));

Object.assign(theme, lock, textStyles, Object.fromEntries(weights.map((w) => [`font-weight-${weightName[w]}`, String(w)])), {
  "radius-sm": radius["radius-sm"],
  "radius-lg": "var(--radius)",
  "radius-xl": radius["radius-xl"],
  "shadow-float": "var(--float-shadow)",
  "spacing-control": "var(--control)",
  "ease-out": tokens.easing.tokens.find((t) => t.name === "ease-out").value,
});

const reducedMotion = {
  "*, ::before, ::after": {
    "animation-duration": "0.01ms !important",
    "animation-iteration-count": "1 !important",
    "transition-duration": "0.01ms !important",
    "scroll-behavior": "auto !important",
  },
};
const themeCss = {
  "@layer base": {
    html: { "font-size-adjust": INTER_ASPECT },
    body: { "font-variant-numeric": "tabular-nums" },
  },
  "@media (pointer: coarse)": { ":root": { "--control": size["control-touch"] } },
  "@media (prefers-reduced-motion: reduce)": reducedMotion,
};

// ---- registry --------------------------------------------------------------
const componentFiles = readdirSync(join(ROOT, "components/ui")).filter((f) => f.endsWith(".tsx")).sort();
const pkg = JSON.parse(read("package.json"));
const runtimeDeps = ["@base-ui/react", "class-variance-authority", "cn", "lucide-react"].map((d) => `${d}@^${pkg.dependencies[d]}`);

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "keagan-design-system",
  homepage: `https://github.com/${REPO}`,
  items: [
    {
      name: "app-defaults",
      type: "registry:item",
      title: "Keagan app defaults",
      // No shadcn components and no same-repo dependencies: installed together, shadcn's
      // defaults overwrite a theme, and refs are not inherited across dependencies.
      description: "The core 12 components, built to DESIGN.md, DESIGN.md itself and its ESLint rules. Install theme and font-inter after it.",
      dependencies: runtimeDeps,
      devDependencies: [`eslint-plugin-better-tailwindcss@^${pkg.devDependencies["eslint-plugin-better-tailwindcss"]}`],
      files: [
        ...componentFiles.map((f) => ({ path: `components/ui/${f}`, type: "registry:ui" })),
        { path: "lib/utils.ts", type: "registry:lib" },
        { path: "DESIGN.md", type: "registry:file", target: "~/DESIGN.md" },
        { path: "eslint.design.js", type: "registry:file", target: "~/eslint.design.js" },
      ],
    },
    {
      name: "theme",
      type: "registry:theme",
      title: "Keagan theme",
      description: `Colours, type scale, radius, shadow, control size and motion from tokens.json (v${tokens.version}). Removes every Tailwind default outside the system.`,
      cssVars: { theme, light, dark },
      css: themeCss,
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

// ---- viewer bundle -----------------------------------------------------------
// The bundle carries React 19, the version apps run, and sets window.React and window.ReactDOM
// for the previews. The page's default React 18 would not do: it does not pass ref to function
// components, so menus and popovers lose their anchor. The page's library list is empty.

function cssBlock(selector, decls) {
  return `${selector} {\n${Object.entries(decls).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`;
}

function viewerCss() {
  // Same theme keys as the registry; colours, radius, --control and the shadow come from the page's tokens.css.
  const vTheme = { ...theme, "shadow-float": "var(--shadow-float)" };
  const themeDecls = Object.fromEntries(Object.entries(vTheme).map(([k, v]) => [`--${k}`, v]));
  return [
    `@import "tailwindcss" source(none);`,
    `@import "tw-animate-css";`,
    `@import "shadcn/tailwind.css";`,
    `@source "${join(ROOT, "components/ui")}";`,
    `@source "${join(ROOT, "viewer/project/components")}/*/preview.html";`,
    `@custom-variant dark (&:is([data-theme="dark"] *));`,
    cssBlock("@theme inline", themeDecls),
    `@layer base {\n  html { font-size-adjust: ${INTER_ASPECT}; }\n  body { margin: 0; font-variant-numeric: tabular-nums; @apply bg-background text-foreground font-sans; }\n  * { @apply border-border outline-ring; }\n}`,
    `@media (pointer: coarse) {\n  :root { --control: ${size["control-touch"]}; }\n}`,
    `@media (prefers-reduced-motion: reduce) {\n${cssBlock("  *, ::before, ::after", reducedMotion["*, ::before, ::after"])}\n}`,
  ].join("\n");
}

async function viewerBundle() {
  mkdirSync(join(ROOT, ".scratch"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".scratch", "viewer-"));
  try {
    const entry = join(dir, "entry.tsx");
    const imports = componentFiles.map((f, i) => `import * as m${i} from "${join(ROOT, "components/ui", f)}";`);
    writeFileSync(
      entry,
      [
        `import * as React from "react";`,
        `import * as ReactDOM from "react-dom";`,
        `import { createRoot, hydrateRoot } from "react-dom/client";`,
        ...imports,
        `window.React = React;`,
        `window.ReactDOM = Object.assign({}, ReactDOM, { createRoot, hydrateRoot });`,
        `window.Keagan = Object.assign({}, ${componentFiles.map((_, i) => `m${i}`).join(", ")});`,
      ].join("\n") + "\n"
    );
    const js = await esbuild.build({
      entryPoints: [entry],
      bundle: true,
      format: "iife",
      minify: true,
      write: false,
      legalComments: "none",
      target: "es2020",
      jsx: "automatic",
      define: { "process.env.NODE_ENV": '"production"' },
      alias: { "@": ROOT },
      tsconfig: join(ROOT, "tsconfig.json"),
      logLevel: "error",
    });
    let bundle = js.outputFiles[0].text.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
    bundle = `/* @ds-bundle: {"format":4,"namespace":"Keagan"} */\n${bundle}`;
    writeFileSync(join(dir, "in.css"), viewerCss());
    execFileSync(join(ROOT, "node_modules/.bin/tailwindcss"), ["-i", join(dir, "in.css"), "-o", join(dir, "out.css"), "--minify"], { cwd: ROOT, stdio: "pipe" });
    const css = readFileSync(join(dir, "out.css"), "utf8");
    return { bundle, css };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const { bundle, css } = await viewerBundle();
mkdirSync(join(ROOT, "viewer/project/fonts"), { recursive: true });
const fontSrc = join(ROOT, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2");

// Each component's guidelines on the page come from its "### <Name>" section of DESIGN.md.
const design = read("DESIGN.md");
const componentsSection = design.slice(design.indexOf("## Components"), design.indexOf("\n## ", design.indexOf("## Components") + 3));
const componentReadmes = Object.fromEntries(
  [...componentsSection.matchAll(/^### (.+)\n\n([\s\S]*?)(?=\n### |(?![\s\S]))/gm)].map(([, name, body]) => [
    `viewer/project/components/${name.replaceAll(" ", "")}/README.md`,
    `# ${name.replaceAll(" ", "")}\n\n${body.trim()}\n`,
  ])
);
if (Object.keys(componentReadmes).length !== 12) throw new Error(`DESIGN.md should have 12 component sections, found ${Object.keys(componentReadmes).length}`);

const outputs = {
  ...componentReadmes,
  "registry.json": JSON.stringify(registry, null, 2) + "\n",
  "viewer/project/tokens.json": JSON.stringify(tokens, null, 1) + "\n",
  "viewer/project/README.md": read("DESIGN.md").replace(/^# .*\n+/, ""),
  "viewer/project/components/bundle.js": bundle,
  "viewer/project/components/bundle.css": css,
};
let stale = [];
for (const [path, text] of Object.entries(outputs)) {
  let current = null;
  try { current = read(path); } catch {}
  if (current === text) continue;
  if (check) stale.push(path);
  else writeFileSync(join(ROOT, path), text);
}
const fontOut = join(ROOT, "viewer/project/" + tokens.type.fonts[0].file);
let fontSame = false;
try { fontSame = readFileSync(fontOut).equals(readFileSync(fontSrc)); } catch {}
if (!fontSame) (check ? stale.push(fontOut) : copyFileSync(fontSrc, fontOut));
if (stale.length) {
  console.error(`Out of date, run node scripts/build.mjs: ${stale.join(", ")}`);
  process.exit(1);
}
console.log(check ? "Generated files are up to date." : "Built registry.json and the viewer files.");
