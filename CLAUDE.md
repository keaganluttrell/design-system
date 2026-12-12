# Keagan design system

Personal design system for Keagan's apps, published as a shadcn GitHub registry. Version 0.2.0: still being refined from examples, not v1.

## Sources of truth
- `tokens.json`: every value. Shape follows the claude.ai Design System page (lists of `{name, value, usage}`).
- `DESIGN.md`: every rule. Principles in priority order; never weaken principles 4 (quiet success, loud failure) or 5 (fixed frames, live content).

## Generated: never hand-edit
- `registry.json`, `viewer/project/README.md`, `viewer/project/tokens.json`.
- After changing a source, run `node scripts/build.mjs`. `node scripts/build.mjs --check` fails if anything is stale.

## The claude.ai page
- `viewer/project/` mirrors the files of the Keagan design system page (a Design System artifact). After a change, publish those files to it too, so the page and the repo match.

## Testing a change
- Install into a scratch shadcn app (Vite, Base UI, nova preset) before merging, with both commands from README.md, each address ending in `#<branch>`. Build the app, then check `src/index.css` has the theme's values (`--radius: 6px`, `--font-sans` on Inter), not shadcn's defaults.
- Keep `theme` and `font-inter` out of `app-defaults`' registryDependencies: installed in one tree with shadcn's components, shadcn's defaults overwrite them. Refs are also not inherited across dependencies, so an unpinned same-repo dependency resolves at main.
