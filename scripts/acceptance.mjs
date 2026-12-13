// Acceptance test: installs the registry into a fresh shadcn app (Vite, Base UI, nova) the way
// README.md says, builds it, and checks in Chromium that what ships follows DESIGN.md.
//   node scripts/acceptance.mjs                 install this checkout (built locally with `shadcn build`)
//   node scripts/acceptance.mjs --ref <branch>  install from GitHub at that branch or tag (needs it pushed)
//   --keep                                      leave the app in .scratch/app
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const SCRATCH = join(ROOT, ".scratch");
const APP = join(SCRATCH, "app");
const args = process.argv.slice(2);
const ref = args.includes("--ref") ? args[args.indexOf("--ref") + 1] : null;
const tokens = JSON.parse(readFileSync(join(ROOT, "tokens.json"), "utf8"));
const size = Object.fromEntries(tokens.size.tokens.map((t) => [t.name, parseInt(t.value)]));

const run = (cmd, argv, cwd = APP) => execFileSync(cmd, argv, { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", env: { ...process.env, CI: "1" } });
const shadcn = (...argv) => run("npx", ["-y", "shadcn@4.24.1", ...argv]);
const failures = [];
const expect = (ok, what, detail = "") => { if (!ok) failures.push(`${what}${detail ? `: ${detail}` : ""}`); console.log(`${ok ? "pass" : "FAIL"}  ${what}${!ok && detail ? ` (${detail})` : ""}`); };

// 1. A fresh app.
rmSync(APP, { recursive: true, force: true });
mkdirSync(SCRATCH, { recursive: true });
console.log("Creating a Vite + Base UI (nova) app…");
run("npx", ["-y", "shadcn@4.24.1", "init", "-t", "vite", "-b", "base", "-p", "nova", "-n", "app", "--no-monorepo", "-y"], SCRATCH);

// 2. Install, in README order: the components and DESIGN.md, then the theme and the font.
let items;
if (ref) {
  const at = (name) => `keaganluttrell/design-system/${name}#${ref}`;
  items = [[at("app-defaults")], [at("theme"), at("font-inter")]];
} else {
  const out = join(SCRATCH, "r");
  rmSync(out, { recursive: true, force: true });
  run("npx", ["-y", "shadcn@4.24.1", "build", "-o", out], ROOT);
  items = [[join(out, "app-defaults.json")], [join(out, "theme.json"), join(out, "font-inter.json")]];
}
console.log(`Installing ${ref ? `from GitHub at ${ref}` : "this checkout"}…`);
for (const step of items) shadcn("add", ...step, "-y", "--overwrite");

// 3. The probe app, then a production build (tsc -b type-checks our components inside the app too).
cpSync(join(ROOT, "scripts/acceptance/App.tsx"), join(APP, "src/App.tsx"));
console.log("Building the app…");
run("npm", ["run", "build"]);

// The app's lint, wired up as the README says: our own components pass it, the probe line fails it.
const eslintConfig = join(APP, "eslint.config.js");
writeFileSync(eslintConfig, readFileSync(eslintConfig, "utf8")
  .replace(/(import [^\n]+\n)(?!import)/, `$1import design from './eslint.design.js'\n`)
  .replace(/,?\n\]\)\s*$/, ",\n  design,\n])\n"));
const eslint = spawnSync(join(APP, "node_modules/.bin/eslint"), ["--format", "json", "src"], { cwd: APP, encoding: "utf8" });
expect(eslint.stdout.startsWith("["), "the app's ESLint runs with the design lint added", eslint.stderr.split("\n").find((l) => /Error/.test(l)));
const lint = eslint.stdout.startsWith("[") ? JSON.parse(eslint.stdout) : [];
const lintHits = lint.flatMap((f) => f.messages.map((m) => ({ file: relative(APP, f.filePath), line: m.line, rule: m.ruleId, text: m.message })));
const probeLine = readFileSync(join(APP, "src/App.tsx"), "utf8").split("\n").findIndex((l) => l.includes('id="forbidden"')) + 1;
const designHits = lintHits.filter((h) => h.rule?.startsWith("better-tailwindcss/"));
expect(designHits.every((h) => h.file === "src/App.tsx" && h.line === probeLine), "the 12 components pass the app's design lint", designHits.filter((h) => h.line !== probeLine).map((h) => `${h.file}:${h.line} ${h.text}`).join("; "));
expect(designHits.length === 8, "the design lint reports all 8 off-system classes on the probe line", `${designHits.length}: ${designHits.map((h) => h.text).join("; ")}`);

// 4. Static checks on what was installed.
const indexCss = readFileSync(join(APP, "src/index.css"), "utf8");
const distCss = readFileSync(join(APP, "dist/assets", run("ls", ["dist/assets"]).split("\n").find((f) => f.endsWith(".css"))), "utf8");
expect(existsSync(join(APP, "DESIGN.md")) && readFileSync(join(APP, "DESIGN.md"), "utf8") === readFileSync(join(ROOT, "DESIGN.md"), "utf8"), "DESIGN.md installed unchanged");
for (const c of ["button", "input", "field", "select", "checkbox", "switch", "dialog", "dropdown-menu", "popover", "table", "tabs", "skeleton"]) {
  const mine = readFileSync(join(ROOT, "components/ui", `${c}.tsx`), "utf8");
  const theirs = existsSync(join(APP, "src/components/ui", `${c}.tsx`)) ? readFileSync(join(APP, "src/components/ui", `${c}.tsx`), "utf8") : "";
  expect(theirs.includes(mine.split("\n").find((l) => l.includes("className")) ?? "@@"), `${c}.tsx is ours, not shadcn's`);
}
expect(/--radius:\s*6px/.test(indexCss), "--radius is 6px");
expect(/--font-sans:\s*'Inter Variable'/.test(indexCss), "--font-sans is Inter");
for (const c of ["text-sm", "font-medium", "shadow-md", "rounded-md", "bg-red-500"]) expect(!new RegExp(`\\.${c}\\{`).test(distCss), `off-system class .${c} has no CSS`);
for (const c of ["text-body", "font-semibold", "shadow-float", "rounded-lg", "h-control"]) expect(new RegExp(`\\.${c}\\{`).test(distCss), `system class .${c} exists`);

// 5. In the browser.
const server = spawn(join(APP, "node_modules/.bin/vite"), ["preview", "--port", "4317", "--strictPort"], { cwd: APP, stdio: "ignore" });
const URL = "http://localhost:4317/";
for (let i = 0; i < 60; i++) { try { await fetch(URL); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }

const browser = await chromium.launch();
try {
  const contexts = [
    { name: "phone, light", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: "light", control: size["control-touch"] },
    { name: "phone, dark", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: "dark", control: size["control-touch"] },
    { name: "desktop, light", viewport: { width: 1280, height: 900 }, colorScheme: "light", control: size.control },
    { name: "desktop, dark", viewport: { width: 1280, height: 900 }, colorScheme: "dark", control: size.control },
  ];
  for (const { name, control, ...opts } of contexts) {
    console.log(`\n${name}`);
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(URL, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const box = async (sel) => page.locator(sel).first().boundingBox();
    const style = (sel, ...props) => page.locator(sel).first().evaluate((e, p) => Object.fromEntries(p.map((k) => [k, getComputedStyle(e)[k]])), props);

    for (const id of ["#pay", "#phone", "#select", "#tabs", "#menu"]) {
      const b = await box(id);
      expect(Math.round(b.height) === control, `${id} is ${control}px tall`, `${b.height}px`);
    }
    const btn = await style("#pay", "fontSize", "fontWeight", "fontFamily", "borderRadius");
    expect(btn.fontSize === "16px" && btn.fontWeight === "600", "button text is 16px semibold", `${btn.fontSize}/${btn.fontWeight}`);
    expect(btn.fontFamily.includes("Inter"), "text is in Inter", btn.fontFamily);
    expect(btn.borderRadius === "6px", "button radius is 6px", btn.borderRadius);
    const inp = await style("#phone", "fontSize");
    expect(inp.fontSize === "16px", "input text is 16px", inp.fontSize);
    const lbl = await style("#label", "fontSize", "fontWeight");
    expect(lbl.fontSize === "12px" && lbl.fontWeight === "600", "label is 12px semibold", `${lbl.fontSize}/${lbl.fontWeight}`);
    expect(await page.evaluate(() => getComputedStyle(document.body).fontVariantNumeric) === "tabular-nums", "tabular figures");
    expect(await page.evaluate(() => document.fonts.check("16px 'Inter Variable'")), "Inter loaded");
    const dark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    expect(dark === (opts.colorScheme === "dark"), `follows the device (${opts.colorScheme})`);
    const destr = await style("#destructive", "backgroundColor");
    expect(!/\/ 0\.|rgba\(.*, 0\.\d+\)/.test(destr.backgroundColor), "destructive button is solid", destr.backgroundColor);

    // Fixed frames: nothing moves when content changes.
    const payBefore = await box("#pay");
    await page.click("#pay");
    const payPending = await box("#pay");
    expect(await page.locator("#pay").getAttribute("aria-busy") === "true", "pending button is busy");
    await page.click("#pay-done");
    await page.waitForTimeout(250);
    const payDone = await box("#pay");
    expect(payBefore.width === payPending.width && payBefore.width === payDone.width, "button keeps its width: Pay → Paying… → Paid", `${payBefore.width}/${payPending.width}/${payDone.width}`);
    const fieldBefore = await box("#field");
    await page.click("#fail");
    const fieldAfter = await box("#field");
    expect(fieldBefore.height === fieldAfter.height, "an error does not change the field's height", `${fieldBefore.height} → ${fieldAfter.height}`);
    expect(await page.locator("[data-slot=field-error]").first().textContent() !== "", "the error shows");
    const tabsBefore = await box("#tabs");
    await page.click("#tab-sep");
    const tabsAfter = await box("#tabs");
    expect(tabsBefore.width === tabsAfter.width, "selecting a tab does not change the tab bar's width", `${tabsBefore.width} → ${tabsAfter.width}`);

    // Tap areas reach the control height.
    // Base UI puts an id on the hidden native input, so find the visible control by its slot.
    for (const slot of ["checkbox", "switch"]) {
      const el = page.locator(`[data-slot=${slot}]`).first();
      const b = await el.boundingBox();
      const before = await el.getAttribute("aria-checked");
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2 + control / 2 - 3);
      const after = await el.getAttribute("aria-checked");
      expect(before !== after, `${slot} toggles from the edge of its ${control}px tap area`);
    }

    // Floating layers: shadow-float, control-height items.
    await page.click("#menu");
    await page.waitForSelector("#menu-item");
    await page.waitForFunction(() => document.querySelector("[data-slot=dropdown-menu-content]").getAnimations({ subtree: true }).length === 0);
    const item = await box("#menu-item");
    expect(Math.round(item.height) === control, `menu items are ${control}px tall`, `${item.height}px`);
    const menuShadow = await page.locator("[data-slot=dropdown-menu-content]").evaluate((e) => getComputedStyle(e).boxShadow);
    expect(menuShadow !== "none" && /8px 24px/.test(menuShadow), "menus use shadow-float", menuShadow);
    await page.keyboard.press("Escape");
    await page.click("#dialog");
    await page.waitForSelector("#dialog-content");
    await page.waitForFunction(() => document.querySelector("#dialog-content").getAnimations({ subtree: true }).length === 0);
    const dlg = await style("#dialog-content", "borderRadius", "boxShadow");
    expect(dlg.borderRadius === "8px" && /8px 24px/.test(dlg.boxShadow), "dialog has radius-xl and shadow-float", `${dlg.borderRadius} ${dlg.boxShadow}`);
    await page.keyboard.press("Escape");

    expect(errors.length === 0, "no console errors", errors.join(" | "));
    await ctx.close();
  }

  console.log("\nreduced motion");
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  const dur = await page.locator("#pay").evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(parseFloat(dur) <= 0.00001, "transitions are instant", dur);
  await ctx.close();
} finally {
  await browser.close();
  server.kill();
}

if (!args.includes("--keep")) rmSync(APP, { recursive: true, force: true });
if (failures.length) {
  console.error(`\n${failures.length} failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("\nAll acceptance checks passed.");
