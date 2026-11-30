---
id: panel
noun: Panel
status: ruled
owner: system
cells:
  web: "Flat: `surface`, `border`, `radius-large`. Raised (dialogs, menus, popovers): `surface-raised` + `elevation-raised`, over `scrim` when modal. Code inside panels uses `font-code` on `surface-subtle`."
assertions:
  - {kind: gate-check, ref: 'airframe#contrast-below', platform: web}
  - {kind: gate-check, ref: 'airframe#primitive-read-by-consumer', platform: web}
---

Flat: `surface`, `border`, `radius-large`. Raised (dialogs, menus, popovers): `surface-raised` + `elevation-raised`, over `scrim` when modal. Code inside panels uses `font-code` on `surface-subtle`.
