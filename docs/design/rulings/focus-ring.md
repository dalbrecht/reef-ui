---
id: focus-ring
noun: Focus ring
status: ruled
owner: system
cells:
  web: "Every interactive element shows `focus-ring` at `focus-width`, `focus-offset` on keyboard focus (`:focus-visible`), never on pointer focus alone; never removed without replacement. Offset is `focus-offset` outside the element, except inside clipped containers such as navigation, where the ring is inset (negative `focus-offset`), and on text inputs, where it is `border-width` so the ring hugs the field."
assertions:
  - {kind: gate-check, ref: 'specimen#focus-visible', platform: web}
---

Every interactive element shows `focus-ring` at `focus-width`, `focus-offset` on keyboard focus (`:focus-visible`), never on pointer focus alone; never removed without replacement. Offset is `focus-offset` outside the element, except inside clipped containers such as navigation, where the ring is inset (negative `focus-offset`), and on text inputs, where it is `border-width` so the ring hugs the field.
