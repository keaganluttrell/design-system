# Field

A label, a control and one message line.

- `FieldError` always renders and reserves its 16px line, so an error never pushes the layout. Put it in every Field that can fail, empty until it does.
- Errors use `destructive`, say what is wrong and how to fix it, and stay until fixed.
- Validate on blur or submit, never on every keystroke.
