# @keagan/design-system

A terminal-first design system. ANSI palette. Monospace only. No framework.

## Table of Contents

- [Philosophy](#philosophy)
- [Getting Started](#getting-started)
- [Design Tokens](#design-tokens)
  - [Color](#color)
  - [Spacing](#spacing)
  - [Typography](#typography)
- [Light Mode](#light-mode)
- [Base Styles](#base-styles)
- [ASCII Decoration](#ascii-decoration)
- [Component Guidelines](#component-guidelines)
- [Roadmap](#roadmap)

---

## Philosophy

This design system is built on three constraints:

1. **Two colors.** A background and a foreground. That's the terminal. Everything else is an accent.
2. **Color is scarce.** ANSI colors exist for emphasis only. If everything is highlighted, nothing is.
3. **Monospace only.** One font family. Hierarchy comes from size and color, never weight.

No shadows. No border-radius. No gradients. No SVG icons. Box-drawing characters and ASCII symbols handle decoration and iconography.

The terminal is the most constrained design environment that still works. That constraint is the point.

---

## Getting Started

### Install

```bash
npm install @keagan/design-system
```

### Import

Import everything:

```css
@import "@keagan/design-system";
```

Or import individual token files:

```css
@import "@keagan/design-system/tokens/color.css";
@import "@keagan/design-system/tokens/space.css";
@import "@keagan/design-system/tokens/type.css";
@import "@keagan/design-system/tokens/base.css";
```

### Font

The typeface is JetBrains Mono with Fira Code and system monospace fallbacks. Load it yourself:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
```

Or self-host. Ligatures are enabled by default via `font-variant-ligatures`.

---

## Design Tokens

All tokens are CSS custom properties on `:root`. Override them on any scope to theme a section.

### Color

#### Base

The terminal. Two colors. Swap them for light mode.

| Token | Dark | Light |
|---|---|---|
| `--color-bg` | `#0a0a0a` | `#e0e0e0` |
| `--color-fg` | `#e0e0e0` | `#0a0a0a` |

#### ANSI Palette

Classic terminal colors. 8 standard + 16 total with bright variants. These do NOT change between light and dark mode.

| Token | Value | Hex |
|---|---|---|
| `--color-ansi-black` | `#000000` | |
| `--color-ansi-red` | `#aa0000` | |
| `--color-ansi-green` | `#00aa00` | |
| `--color-ansi-yellow` | `#aa5500` | |
| `--color-ansi-blue` | `#0000aa` | |
| `--color-ansi-magenta` | `#aa00aa` | |
| `--color-ansi-cyan` | `#00aaaa` | |
| `--color-ansi-white` | `#aaaaaa` | |
| `--color-ansi-bright-black` | `#555555` | |
| `--color-ansi-bright-red` | `#ff5555` | |
| `--color-ansi-bright-green` | `#55ff55` | |
| `--color-ansi-bright-yellow` | `#ffff55` | |
| `--color-ansi-bright-blue` | `#5555ff` | |
| `--color-ansi-bright-magenta` | `#ff55ff` | |
| `--color-ansi-bright-cyan` | `#55ffff` | |
| `--color-ansi-bright-white` | `#ffffff` | |

#### Semantic Colors

Map to ANSI values. Use these in components, not raw ANSI tokens.

| Token | Maps To | Usage |
|---|---|---|
| `--color-text-primary` | `--color-fg` | Body text |
| `--color-text-secondary` | `--color-ansi-bright-black` | Secondary text |
| `--color-text-muted` | `--color-ansi-bright-black` | Muted / disabled text |
| `--color-text-inverse` | `--color-bg` | Text on filled surfaces |
| `--color-border` | `--color-fg` | Default borders |
| `--color-border-subtle` | `--color-ansi-bright-black` | Subtle dividers |
| `--color-surface` | `--color-bg` | Page background |
| `--color-surface-raised` | `--color-ansi-bright-black` | Elevated surfaces |
| `--color-accent` | `--color-ansi-cyan` | Links, interactive elements |
| `--color-success` | `--color-ansi-green` | Success states |
| `--color-error` | `--color-ansi-red` | Error states |
| `--color-warning` | `--color-ansi-yellow` | Warning states |
| `--color-info` | `--color-ansi-blue` | Informational |
| `--color-highlight` | `--color-ansi-magenta` | Special emphasis |

### Spacing

8px base unit. Scale runs from 0 to 128px.

| Token | Value | rem |
|---|---|---|
| `--space-0` | 0px | 0 |
| `--space-1` | 2px | 0.125 |
| `--space-2` | 4px | 0.25 |
| `--space-3` | 8px | 0.5 |
| `--space-4` | 12px | 0.75 |
| `--space-5` | 16px | 1 |
| `--space-6` | 24px | 1.5 |
| `--space-7` | 32px | 2 |
| `--space-8` | 48px | 3 |
| `--space-9` | 64px | 4 |
| `--space-10` | 96px | 6 |
| `--space-11` | 128px | 8 |

Use these for all margin, padding, gap, and sizing. No arbitrary values.

### Typography

#### Font Family

| Token | Value |
|---|---|
| `--font-mono` | `"JetBrains Mono", "Fira Code", "Cascadia Code", ui-monospace, monospace` |

One font. Monospace. Ligatures enabled.

#### Font Sizes

| Token | Value | px |
|---|---|---|
| `--text-xs` | 0.75rem | 12 |
| `--text-sm` | 0.875rem | 14 |
| `--text-base` | 1rem | 16 |
| `--text-lg` | 1.25rem | 20 |
| `--text-xl` | 1.5rem | 24 |
| `--text-2xl` | 2rem | 32 |
| `--text-3xl` | 3rem | 48 |

#### Line Heights

| Token | Value | Usage |
|---|---|---|
| `--leading-tight` | 1.1 | Display headings |
| `--leading-snug` | 1.25 | Headings |
| `--leading-normal` | 1.5 | Body text (default) |
| `--leading-relaxed` | 1.75 | Long-form reading |

#### Letter Spacing

| Token | Value | Usage |
|---|---|---|
| `--tracking-tight` | -0.025em | Large headings |
| `--tracking-normal` | 0 | Default |
| `--tracking-wide` | 0.05em | Uppercase labels |
| `--tracking-wider` | 0.1em | Labels, badges |

---

## Light Mode

Light mode is an inverted terminal. Same ANSI palette. Same semantic mappings. Just swap bg and fg.

Toggle with a data attribute:

```html
<html data-theme="light">
```

Or toggle via JavaScript:

```js
document.documentElement.setAttribute('data-theme', 'light');
```

To detect system preference:

```js
const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
document.documentElement.setAttribute('data-theme', prefersLight ? 'light' : 'dark');
```

The semantic tokens automatically remap. Components need no changes.

---

## Base Styles

The `base.css` import provides:

- **Box-sizing reset** — `border-box` everywhere
- **Margin/preset reset** — zeroed
- **Root typography** — monospace, 16px, normal line-height, ligatures on
- **Selection** — accent-colored background
- **Links** — accent color with underline, bright cyan on hover
- **Code** — monospace with ligatures, `overflow-x: auto` on pre
- **Horizontal rule** — 1px subtle border
- **Images** — `max-width: 100%`, block display

No class names. No utility classes. Just element defaults.

---

## ASCII Decoration

This system uses Unicode box-drawing and block characters instead of SVG icons. Reference:

### Box Drawing

```
╔═══╗  ┌───┐  ╭───╮
║   │  │   │  │   │
╚═══╝  └───┘  ╰───╯

╔═══════╗
║       ║
╚═══════╝

  ┌─────────────────────────┐
  │                         │
  └─────────────────────────┘
```

### Block Elements

```
█  Full block
▀  Upper half
▄  Lower half
▌  Left half
▐  Right half
░  Light shade
▒  Medium shade
▓  Heavy shade
```

### Bullets and Markers

```
▸  Right pointer
▾  Down pointer
●  Filled circle
○  Open circle
■  Filled square
□  Open square
─  Horizontal line
│  Vertical line
┆  Dashed vertical
┊  Dashed vertical (thin)
```

### Arrows

```
← →  ↑ ↓
↔  ↕
⇐  ⇒  ⇑  ⇓
⇔  ⇕
```

### Common Patterns

Section divider:
```
─────────────────────────────────────
```

Card border:
```
┌──────────────────────────────────┐
│                                  │
└──────────────────────────────────┘
```

Emphasis marker:
```
▸ key point
```

Status indicators:
```
● online
○ offline
◐ loading
```

---

## Component Guidelines

Components don't exist yet. They emerge from usage. When you find yourself writing the same pattern three times, extract it.

When building components, follow these rules:

1. **Use semantic tokens**, not raw ANSI values. `--color-accent`, not `--color-ansi-cyan`.
2. **Borders are 1px solid.** Use `--color-border` or `--color-border-subtle`.
3. **No border-radius.** Terminals don't have rounded corners.
4. **No box-shadow.** Use borders or color for visual weight.
5. **Hover states invert.** Swap bg and fg. That's the terminal hover.
6. **Focus states use accent border.** 1px solid `--color-accent`.
7. **Disabled states use `--color-text-muted`** with `--color-border-subtle`.
8. **Use box-drawing characters for structure.** Not CSS borders for decorative frames.

### Example: Button

```css
.ds-btn {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--color-text-primary);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: var(--space-2) var(--space-4);
  cursor: pointer;
  line-height: var(--leading-snug);
}

.ds-btn:hover {
  color: var(--color-text-inverse);
  background: var(--color-text-primary);
}

.ds-btn:focus-visible {
  outline: none;
  border-color: var(--color-accent);
}

.ds-btn:disabled {
  color: var(--color-text-muted);
  border-color: var(--color-border-subtle);
  cursor: not-allowed;
}
```

### Example: Card

```css
.ds-card {
  border: 1px solid var(--color-border);
  padding: var(--space-5);
}

.ds-card-header {
  font-size: var(--text-lg);
  line-height: var(--leading-snug);
  margin-bottom: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border-subtle);
}
```

---

## Roadmap

- [x] Color tokens (ANSI palette + semantics)
- [x] Spacing tokens (8px grid)
- [x] Typography tokens (monospace scale)
- [x] Base styles (reset, links, code, selection)
- [x] Light mode support
- [ ] Component patterns (emerge from usage)
- [ ] React component library (if needed)
- [ ] Storybook documentation (if needed)

---

## License

MIT
