# Keagan design system

Personal design system for Keagan's apps, published as a shadcn GitHub registry. Version 0.4.0: still being refined from examples, not v1.

## Sources of truth
- `tokens.json`: every value. Shape follows the claude.ai Design System page (lists of `{name, value, usage}`).
- `DESIGN.md`: every rule, including each component's (`### <Name>` under Components). Principles in priority order; never weaken principles 4 (quiet success, loud failure) or 5 (fixed frames, live content).
- `components/ui/*.tsx`: the 12 components, restyled from shadcn base-nova to DESIGN.md. Apps and the claude.ai page both run these files.
- `lib/utils.ts`: `cn`, configured with the type scale. Add a type style to `tokens.json` and here together.
- `eslint.design.js`: the class rules apps lint with (eslint-plugin-better-tailwindcss). `scripts/lint.mjs` imports its `restrict` list, so change a rule there once.
- `viewer/project/components/<Name>/preview.html`, `Cover`, `FixedFrames`: hand-written page content.

## Generated: never hand-edit
- `registry.json`; `viewer/project/README.md`, `tokens.json`, `fonts/`, `components/bundle.js`, `components/bundle.css` and each component's `README.md`.
- After changing a source, run `npm run build`. `npm run check` fails if anything is stale, a forbidden class is used, or the components don't type-check.

## Decisions to keep
- `app-defaults` has no shadcn components and no same-repo registryDependencies. Installed in one tree with shadcn's components, shadcn's defaults overwrite a theme and font; refs are not inherited across dependencies, so an unpinned same-repo dependency resolves at main. Theme and font install as a second command.
- The theme removes off-system Tailwind defaults key by key (`--text-sm: initial`, ...), read from the installed `tailwindcss/theme.css`. Namespace resets (`--radius-*: initial`) would also wipe the allowed values, because shadcn writes new keys after existing ones.
- shadcn's `css` field only takes declarations inside `@utility`, so no `@font-face` or extra `@theme` block can ship. The font fallback is `font-size-adjust` plus fixed line heights.
- Apps lint with `eslint-plugin-better-tailwindcss`: `no-unknown-classes` reads the installed theme, so every class the theme removes is reported with no list to keep; `no-restricted-classes` takes our `restrict` patterns for what a theme cannot remove. shadcn cannot edit an app's `eslint.config.js`, so adding `design` there is a one-time manual step (README).
- `bundle.js` carries React 19 and sets `window.React`/`ReactDOM`; the page's `libraries` stays `[]`. React 18 does not pass `ref` to function components, which breaks anchored popups.

## Testing a change
- `npm run check`, then `npm test`: installs this checkout into a fresh shadcn app (Vite, Base UI, nova) with the README's commands, builds it, and checks sizes, type, theme values, fixed frames, tap areas, floating layers and reduced motion in Chromium on phone and desktop, light and dark. CI runs both on every push.
- Before merging, also run `npm test -- --ref <branch>` once the branch is pushed: it installs from GitHub exactly as an app would.

## Releasing
- Bump `version` in `package.json` and `tokens.json` (and the README and this file). When main passes CI, the `tag` job creates `v<version>` at that commit. Cloud sessions cannot push tags, so never tag by hand from one.

## The claude.ai page
- `viewer/project/` mirrors the files of the Keagan design system page (a Design System artifact). After a change, publish those files to it too, so the page and the repo match.
- The page can be edited directly on claude.ai, and nothing here notices. Before publishing, read the page's files and diff them against the last published commit's `viewer/project/`; carry any hand edits into their source (`DESIGN.md`, `tokens.json`, a `preview.html`) first, or the publish overwrites them. The page's own index (`project/design-system.json`) is written last, with `libraries: []`.
