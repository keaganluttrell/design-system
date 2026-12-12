# Keagan design system

The default look and behaviour for every app Keagan builds. Apps only, not marketing websites. It sits on [shadcn/ui](https://ui.shadcn.com) with Base UI primitives and adds five principles, a tuned token set and a core of 12 components. Its main reader is the AI building the app: apply everything here without being asked.

## Principles

Listed in priority order. When two clash, the higher one wins, except that nothing may break a fixed frame or hide a failure to look simpler.

1. **Elegance by subtraction.** Decide the one thing the app does, then cut until only what it needs is left. Test: remove this element. Does anything the user needs break? If not, it goes.
2. **Simple.** One obvious way to do each thing. No redundant information, no duplicate calls to action.
3. **Intuitive.** Usable without reading anything. If it needs a tooltip to be understood, redesign it first.
4. **Quiet success, loud failure.** From the Unix rules of silence and repair. Success gets a small, felt confirmation inside the thing that was pressed. Failure is red, says what broke and what to do next, and stays until fixed.
5. **Fixed frames, live content.** Like a cockpit display, every interactive element keeps its size and position for its whole life. Only its content changes. Size every frame for its longest value and use tabular figures, so a person can tap the same spot again and again.

## Content

- Short, plain, specific. Labels are verbs that say what happens: "Cancel stay", not "OK".
- Errors name the problem and the fix: "Phone needs 10 digits. Add the area code."
- No success banners, no "Great job!". A tick is enough.
- Sentence case everywhere. Numbers as digits.

## Colour

Light and dark, following the device: set the `.dark` class from `prefers-color-scheme` and update it when the setting changes. No in-app theme switch. Greys do almost all the work (`background`, `foreground`, `muted`, `border`, `input`). The main action is `primary`: solid black in light, near-white in dark.

Colour means status. The 16 ANSI terminal colours are the raw palette (`ansi-*`), retuned per theme so every normal colour reads as text at 4.5:1 or more. Components use roles, never raw ANSI:

| Role | From | Use |
| --- | --- | --- |
| `destructive` | `ansi-red` | Failure and destructive actions. Always visible. |
| `success` | `ansi-green` | A tick or dot, sparingly. Never a banner. |
| `warning` | `ansi-yellow` | Needs attention, nothing failed. |
| `info` | `ansi-blue` | Neutral notice. Rare. |
| `chart-1`…`chart-5` | bright blue, green, yellow, magenta, cyan | Chart series. Red is never a series. |

An app may retune the 16 ANSI values like a terminal theme; the roles never change.

## Type

Inter, 4 sizes, 2 weights (400 and 600). Inter is self-hosted (Fontsource, or `next/font` in Next.js). Every style has a fixed line height and the theme sets `font-size-adjust` to Inter's x-height, so text does not jump while the font loads. Tabular figures are on by default.

| Style | Size | Tailwind | Use |
| --- | --- | --- | --- |
| `label` | 12/16 | `text-label` | Labels, captions, meta |
| `body` | 16/24 | `text-body` | Body and every input (16px stops iPhone zoom) |
| `heading` | 20/28 | `text-heading font-semibold` | Headings |
| `display` | 28/32 | `text-display font-semibold` | The one big number or title per screen |

Hierarchy comes from spacing and grey tone first, size second. These are the only sizes: the theme removes Tailwind's others. A new step starts in `tokens.json`.

## Space, shape, depth, motion

- **Spacing:** a 4px grid, seven steps: `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-6` 24 · `space-8` 32 · `space-12` 48. Nothing else.
- **Control size:** every control (button, input, select, tab, menu item) is `h-control`: 40px with a mouse, 44px on a touch screen. Checkbox and switch keep their visual size; their tap area grows to the control height.
- **Radius:** `radius` 6px is the base (`rounded-lg`, what shadcn components use); `radius-sm` 4px for checkboxes (`rounded-sm`); `radius-xl` 8px for dialogs (`rounded-xl`).
- **Depth:** the page is flat. Layers separate with `border`. `shadow-float` is the only shadow and means "on top, and temporary": menus, popovers, dialogs.
- **Motion:** quick and mechanical. Press-down 100ms (`duration-100`); enter and exit 200ms (`duration-200`), on `ease-out`, no bounce. With reduced motion on, the theme makes every transition and animation instant. iPhone web apps cannot vibrate, so the felt confirmation comes from motion.

## Components

The core 12: Button, Input, Field, Select, Checkbox, Switch, Dialog, Dropdown Menu, Popover, Table, Tabs, Skeleton. They install into `components/ui/` already built to these rules; use them as they are. Add anything else from shadcn only when an app needs it, and restyle it to this file first. Every component obeys the principles:

- Sized for its longest state. Loading, success and error change content, never size or position.
- No toasts. Success is a tick in place; errors sit where they happened.
- No standalone spinners. Loading shows inside the frame ("Pay $1,250" becomes "Paying…") or as a Skeleton shaped like what loads.

### Button

Buttons start the one thing a screen is for.

- One `primary` (the default variant) per screen. Everything else is `secondary`, `outline` or `ghost`.
- For an action that takes time, pass every label it will show: `<Button state={state} pending="Paying…" done="Paid">Pay $1,250</Button>`. The button is as wide as its longest label and ignores presses while `pending`.
- Show `done` for about 1.5 seconds, then go back to `idle`. No toast.
- `destructive` only for actions that delete or cancel something real.
- Labels are verbs that say what happens: "Cancel stay", not "OK".
- `size="icon"` for a lone icon with a universal meaning; give it an `aria-label`.

### Input

Single-line text entry.

- Always 16px text, so iPhone never zooms the page.
- Edge uses `input` (3.2:1), not `border`.
- Numbers are right-aligned in tabular figures.
- Wrap in a Field whenever it needs a label or can fail.

### Field

A label, a control and one message line.

- `FieldError` always renders and reserves its 16px line, so an error never pushes the layout. Put it in every Field that can fail, empty until it does.
- Errors use `destructive`, say what is wrong and how to fix it, and stay until fixed.
- Validate on blur or submit, never on every keystroke.

### Select

Choose one option from a short list.

- The trigger is the same frame as Input.
- The list is a floating layer: `popover` with `shadow-float`.
- Over about 10 options, use a searchable combobox instead (add on demand).

### Checkbox

An independent yes or no that applies when the form is saved.

- Label to the right, whole row clickable: put both in a horizontal Field.
- For a setting that applies instantly, use Switch.

### Switch

A setting that takes effect the moment it is flipped.

- No save button needed; the switch moving is the confirmation.
- If saving fails, flip it back and show the error beside it.

### Dialog

Stops the flow for a decision that cannot be undone.

- The title is the question; the body states exactly what will happen.
- Two buttons: the safe one first, the action last, named with a verb.
- Never for success messages or information.

### Dropdown Menu

A short list of actions on one thing.

- Destructive item last, after a separator, with `variant="destructive"`.
- Keyboard shortcuts in `DropdownMenuShortcut`.

### Popover

Extra detail on demand, anchored to what opened it.

- Read-only detail or a small form. Closes on outside tap.

### Table

Rows of records to scan and compare.

- Text left, numbers right (`text-right`), tabular figures.
- Status is a word with a small dot. Only failure gets colour (`destructive`); success gets a green dot at most.
- It scrolls sideways on small screens. For a list of records on a phone, prefer dense rows (Patterns).

### Tabs

Switch between views of the same thing.

- Each tab reserves the width of its label in semibold, so selecting one never nudges the others.
- Two to five tabs.

### Skeleton

Placeholder while content loads.

- Shaped exactly like the content that will replace it: same sizes, same positions.
- Use instead of spinners. Inside a button, use the button's `pending` label instead.

## Patterns

Picked from side-by-side mockups on 2026-12-12. Follow them unless a screen has a strong reason not to.

- **Lists of records are dense rows, not cards.** About 60px per row, hairline `border` between rows. Two lines on the left (the name in semibold, details in `label`), the value and status right-aligned. Fit more on screen; let space and alignment do the grouping.
- **On a phone, the main action is pinned to the bottom.** A full-width `primary` button in a bar with a `border` top edge, always in thumb reach, whatever the screen scrolls to. One per screen. Wider screens: not decided yet.
- **Settings and form sections sit in bordered boxes.** A `label` heading above each group; inside, rows of at least 52px separated by hairlines, in a box with `border`, `radius` and `card` background. Lists of records stay flat; groups of settings get a box.

## Iconography

shadcn's default, Lucide, at 16px with its default stroke, in `currentColor`. An icon stands alone only when its meaning is universal (close, chevrons, search); otherwise it sits beside a label.

## In code

Tokens become Tailwind classes through the installed theme. Use these, never raw values. Classes outside this list do not exist in an app with the theme: `text-sm`, `font-medium`, `shadow-md` or `rounded-md` produce no CSS.

- Surfaces and text: `bg-background`, `text-foreground`, `bg-card`, `bg-muted`, `text-muted-foreground`, `border-border`, `border-input`.
- Main action: `bg-primary text-primary-foreground`. Failure: `text-destructive`, `bg-destructive text-destructive-foreground`.
- Status: `text-success`, `text-warning`, `text-info`, each with a `-foreground` pair for filled surfaces.
- Type: `text-label`, `text-body`, `text-heading`, `text-display`; weights `font-normal` and `font-semibold`.
- Controls: `h-control` (or `size-control`) for anything tappable.
- Radius: `rounded-sm`, `rounded-lg`, `rounded-xl`, `rounded-full`.
- Floating layers: `shadow-float`. No other shadows exist.
- Motion: `duration-100` for press, `duration-200` for enter and exit, always with `ease-out`.
- Spacing: only `1`, `2`, `3`, `4`, `6`, `8`, `12` (for example `gap-2`, `p-4`, `mt-8`).
- Merge classes with `cn` from `@/lib/utils`. It knows the type scale; a plain class merger drops `text-label` next to a text colour.
