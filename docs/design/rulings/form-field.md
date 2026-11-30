---
id: form-field
noun: Form field
status: ruled
owner: system
cells:
  web: "Label above in `weight-strong`; input on `surface` with `border-strong`; focus: `accent` border + `focus-ring`; error: `status-danger-ink` border and help text; help text in `ink-muted`, `text-compact`."
assertions:
  - {kind: gate-check, ref: 'airframe#contrast-below', platform: web}
  - {kind: gate-check, ref: 'airframe#primitive-read-by-consumer', platform: web}
---

Label above in `weight-strong`; input on `surface` with `border-strong`; focus: `accent` border + `focus-ring`; error: `status-danger-ink` border and help text; help text in `ink-muted`, `text-compact`.
