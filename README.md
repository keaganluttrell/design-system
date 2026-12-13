# Keagan design system

My default look and behaviour for every app I build. Built on [shadcn/ui](https://ui.shadcn.com) with Base UI. Version 0.4.0, not v1 yet.

- **Rules:** [DESIGN.md](DESIGN.md), the five principles and every token.
- **Browse it:** the Keagan design system page on claude.ai, with live previews in light and dark.

## Add it to an app

In a project set up with shadcn (Base UI), run both, in this order:

```bash
npx shadcn@latest add keaganluttrell/design-system/app-defaults --overwrite
npx shadcn@latest add keaganluttrell/design-system/theme keaganluttrell/design-system/font-inter
```

The first installs the core 12 components (`components/ui/`), `cn` (`lib/utils.ts`), `DESIGN.md` and `eslint.design.js` (both at the project root). `--overwrite` replaces shadcn's own versions of these files. The second installs the theme and Inter. Run them as two commands: installed together with components, shadcn's defaults overwrite the theme and font. Point the app's `CLAUDE.md` at `DESIGN.md`.

The theme removes every Tailwind class outside the system, so off-system classes like `text-sm` or `shadow-md` produce no CSS.

Then add the design lint to the app's `eslint.config.js`, once:

```js
import design from './eslint.design.js'

export default defineConfig([
  // ...the app's existing config
  design,
])
```

`npm run lint` then reports off-system classes, and the arbitrary values, black and white, spacing, durations and `dark:` overrides a theme cannot remove. It reads the theme from the CSS file named in `components.json`.

Pin a version with `#v0.4.0` at the end of each address.

## What's here

| Path | What |
| --- | --- |
| `tokens.json` | Source of truth for every value |
| `DESIGN.md` | Source of truth for every rule, including each component's |
| `components/ui/` | The 12 components (and their `label` and `separator` parts) |
| `lib/utils.ts` | `cn`, configured for the type scale |
| `registry.json` | The installable registry. Generated |
| `viewer/project/` | Files behind the claude.ai page. Everything but the previews, `Cover` and `FixedFrames` is generated |
| `scripts/build.mjs` | Regenerates the files above |
| `eslint.design.js` | The design lint for apps' ESLint. Installed with `app-defaults` |
| `scripts/lint.mjs` | The same rules over this repo's components and previews |
| `scripts/acceptance.mjs` | Installs into a fresh app and checks the rules in a browser |

The May 2026 terminal-style version lives in the history at commit `689e96d`.
