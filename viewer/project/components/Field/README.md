# Field

A label, a control and one message line.

- The message line is always reserved (16px), so an error never pushes the layout.
- Errors use `destructive`, say what is wrong and how to fix it, and stay until fixed.
- Validate on blur or submit, never on every keystroke.
