---
id: notice
noun: Notice
status: ruled
owner: system
cells:
  web: "Banner: tone ink/surface/border, `radius-medium`, bold lead phrase then sentence. Toast: `surface-raised`, `ink`, `border`, `elevation-raised`, optional single action in `accent-ink`. Toasts never use status fills."
assertions:
  - {kind: gate-check, ref: 'airframe#contrast-below', platform: web}
  - {kind: gate-check, ref: 'airframe#primitive-read-by-consumer', platform: web}
---

Banner: tone ink/surface/border, `radius-medium`, bold lead phrase then sentence. Toast: `surface-raised`, `ink`, `border`, `elevation-raised`, optional single action in `accent-ink`. Toasts never use status fills.
