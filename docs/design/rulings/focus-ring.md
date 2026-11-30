---
id: focus-ring
noun: Focus ring
status: ruled
owner: system
cells:
  web: "Every interactive element shows `focus-ring` at `focus-width`, `focus-offset` on keyboard focus (`:focus-visible`), never on pointer focus alone; never removed without replacement."
assertions:
  - {kind: gate-check, ref: 'specimen#focus-visible', platform: web}
---

Every interactive element shows `focus-ring` at `focus-width`, `focus-offset` on keyboard focus (`:focus-visible`), never on pointer focus alone; never removed without replacement.
