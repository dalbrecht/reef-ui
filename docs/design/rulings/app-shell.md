---
id: app-shell
noun: App shell
status: ruled
owner: system
cells:
  web: "Navigation column on `surface-navigation` with a brand slot \"reef · <app>\" (the `·` in `accent`). Items in `ink-navigation-muted`; the selected item gets `surface-selected`, `ink-navigation`, `weight-strong`, and a **chevron on the right edge in `accent`** — no edge bar, no other selection mark (user's decision). Item label positions do not shift with selection. Narrow layouts are each app's business."
assertions:
  - {kind: gate-check, ref: 'specimen#nav-chevron', platform: web}
---

Navigation column on `surface-navigation` with a brand slot "reef · <app>" (the `·` in `accent`). Items in `ink-navigation-muted`; the selected item gets `surface-selected`, `ink-navigation`, `weight-strong`, and a **chevron on the right edge in `accent`** — no edge bar, no other selection mark (user's decision). Item label positions do not shift with selection. Narrow layouts are each app's business.
