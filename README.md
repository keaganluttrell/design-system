# Keagan design system

My default look and behaviour for every app I build. Built on [shadcn/ui](https://ui.shadcn.com) with Base UI. Version 0.2.0, not v1 yet.

- **Rules:** [DESIGN.md](DESIGN.md), the five principles and every token.
- **Browse it:** the Keagan design system page on claude.ai, with live previews in light and dark.

## Add it to an app

In a project set up with shadcn:

```bash
npx shadcn@latest add keaganluttrell/design-system/app-defaults
npx shadcn@latest add keaganluttrell/design-system/theme keaganluttrell/design-system/font-inter
```

The first installs the core 12 components and `DESIGN.md` at the project root. The second installs the theme and Inter. Run them in this order, as two commands: installed together with the components, shadcn's defaults overwrite the theme and font. Point the app's `CLAUDE.md` at `DESIGN.md`.

Pin a version with `#v0.2.0` at the end of each address.

## What's here

| Path | What |
| --- | --- |
| `tokens.json` | Source of truth for every value |
| `DESIGN.md` | Source of truth for every rule |
| `registry.json` | The installable registry. Generated |
| `viewer/project/` | Files behind the claude.ai page. `README.md` and `tokens.json` there are generated |
| `scripts/build.mjs` | Regenerates the files above |

The May 2026 terminal-style version lives in the history at commit `689e96d`.
