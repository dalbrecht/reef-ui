---
id: status-badge
noun: Status badge
status: ruled
owner: system
cells:
  web: "Pill (`radius-pill`), `text-compact`, `weight-strong`, tone ink/surface/border, leading dot in current colour; label text always present (colour is never the only signal). One of the six tones only."
assertions:
  - {kind: gate-check, ref: 'specimen#badge-text', platform: web}
  - {kind: gate-check, ref: 'airframe#contrast-below', platform: web}
---

Pill (`radius-pill`), `text-compact`, `weight-strong`, tone ink/surface/border, leading dot in current colour; label text always present (colour is never the only signal). One of the six tones only.
