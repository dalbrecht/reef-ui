---
id: button
noun: Button
status: ruled
owner: system
cells:
  web: "Three variants. Primary: `accent` fill, `on-accent` text, `accent-hover` on hover. Secondary: transparent, `accent-ink` text, `border-strong` outline. Danger: `status-danger-surface` fill, `status-danger-ink` text, `status-danger-border` outline. `control-height` visual height, `control-target` hit area, `radius-medium`. Unavailable: `opacity-unavailable`, no hover. Keyboard focus: `focus-ring` outline, `focus-width`, `focus-offset`."
assertions:
  - {kind: gate-check, ref: 'airframe#contrast-below', platform: web}
  - {kind: gate-check, ref: 'airframe#primitive-read-by-consumer', platform: web}
---

Three variants. Primary: `accent` fill, `on-accent` text, `accent-hover` on hover. Secondary: transparent, `accent-ink` text, `border-strong` outline. Danger: `status-danger-surface` fill, `status-danger-ink` text, `status-danger-border` outline. `control-height` visual height, `control-target` hit area, `radius-medium`. Unavailable: `opacity-unavailable`, no hover. Keyboard focus: `focus-ring` outline, `focus-width`, `focus-offset`.
