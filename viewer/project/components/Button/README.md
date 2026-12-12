# Button

Buttons start the one thing a screen is for.

- One `primary` (the default variant) per screen. Everything else is `secondary`, `outline` or `ghost`.
- For an action that takes time, pass every label it will show: `<Button state={state} pending="Paying…" done="Paid">Pay $1,250</Button>`. The button is as wide as its longest label and ignores presses while `pending`.
- Show `done` for about 1.5 seconds, then go back to `idle`. No toast.
- `destructive` only for actions that delete or cancel something real.
- Labels are verbs that say what happens: "Cancel stay", not "OK".
- `size="icon"` for a lone icon with a universal meaning; give it an `aria-label`.
