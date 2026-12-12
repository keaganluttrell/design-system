# Button

Buttons start the one thing a screen is for.

- One `primary` button per screen. Everything else is `secondary`, `outline` or `ghost`.
- Size the button for its longest state ("Pay $1,250", "Paying…", "Paid"). Loading and success change the label inside the frame, never the size.
- Success is a quiet tick in place for about 1.5 seconds. No toast.
- `destructive` only for actions that delete or cancel something real.
- Labels are verbs that say what happens: "Cancel stay", not "OK".
- Press feedback: 1px press-down over `duration-press`.
