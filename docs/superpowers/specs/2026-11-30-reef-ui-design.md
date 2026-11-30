# reef-ui — design

Date: 2026-11-30 · Status: draft for approval · Project 1 of 5

## 1 · Intent

Monti and Xenia are two tools in one family. Today each has its own Airframe
design system and they look unrelated: Monti is light, sage and teal on MUI;
Xenia is an indigo palette imported from legacy CSS (about 70 unnamed
`color-xxxxxx` tokens). **reef-ui** is a new repository that owns one shared
look — **Abyss** — and the roles, invariants and shared component rulings both
apps build on, so a person moving between them feels they are using one
product family.

The work is five projects, in this order (agreed):

1. **reef-ui** — this document: the Abyss system as a standalone Airframe + Gantry project.
2. **Airframe `extends`** — let an app load a pinned reef-ui as a read-only base layer (in `c65llc/airframe`).
3. **Monti adopts reef-ui.**
4. **Xenia adopts reef-ui** — remap its palette onto reef roles, add dark mode, wire native workers.
5. **Gantry cross-repository rulings** — let an app cite a ruling that lives in reef-ui.

This document covers project 1 only and records the decisions that constrain 2–5.

## 2 · Goals, non-goals, anti-goals

**Goals**

1. One named, typed set of reef roles, in light and dark, that both apps read and nothing else.
2. The Abyss look as approved (§5), with every text/background pairing proven by Airframe invariants in both appearances.
3. Status expressed by **meaning**, six tones, replacing Xenia's seven hue-named tones and Monti's danger/warning pair.
4. Seven shared components recorded in Airframe with a Gantry ruling each (§7).
5. A specimen page in reef-ui that renders every role and component in both appearances — the living reference, and the Airframe consumer that keeps reef-ui's own gates honest.

**Non-goals**

- A component code library. Airframe ships no UI code; each app keeps its own implementation (MUI in Monti, plain CSS/JS in Xenia, native controls in the workers).
- Icons, charts, data-viz palettes, or a type scale beyond four sizes. Neither app needs them yet.
- Styling native controls. Xenia's SwiftUI and WPF workers keep OS styling (an existing, deliberate Xenia decision).
- The `extends` mechanism, app migrations and Gantry changes — projects 2–5.

**Anti-goals** (failure even if it technically works)

- A shared system that apps quietly override. An app may add tokens of its own; it may not restate or override a reef role's value.
- Status colours that read as the accent. "Something needs you" must never look like "this is clickable".
- A light mode that is an afterthought. Abyss is designed dark first, but light must pass the same invariants and be shown in the same specimen.
- A clean gate that scanned nothing (Airframe's own anti-goal): reef-ui's gates must scan real consumers — the specimen.

## 3 · Approaches considered

How reef-ui's tokens reach the apps:

| | Approach | Trade-off |
|---|---|---|
| 1 | reef-ui is an Airframe project; each app pins a commit and copies its sources into `design-system/reef/` with a drift check | Works with today's Airframe and keeps full checks; copies live in each repo |
| 2 | reef-ui publishes built CSS/JSON/Swift as packages; apps declare reef variables as `externalProperties` | Conventional; apps lose Airframe enforcement on shared roles and cross-tier contrast |
| **3** | **Add `extends` to Airframe: an app loads a pinned reef-ui as a read-only base layer** | **Cleanest; no copies, full checks; a tool feature must ship first** |

**Chosen: 3** (user's decision). Consequence for this project: reef-ui must be a
complete, self-checking Airframe project on its own, laid out so that a future
`extends` can load its `design-system/` unchanged. Project 2 designs the
loading rules against this real base.

Look direction — three were mocked up (Tide, Lagoon, Abyss; see
`assets/2026-11-30-look-options.html`). **Chosen: Abyss** (user's decision).

## 4 · Repository

- Location: `~/reef-tools/reef-ui` (next to `monti` and `xenia`), Git repository, GitHub remote to be created by the user's choice of owner. *(Builder's call: owner/name; suggest the same owner as the apps.)*
- License: AGPL-3.0-or-later with SPDX headers, matching Monti. *(My call — both apps carry it.)*
- Layout:

```
reef-ui/
  airframe.yaml
  gantry.yaml
  design-system/
    tokens/primitive.tokens.json
    tokens/semantic.tokens.json
    themes/dark.tokens.json          # dark appearance values
    invariants.yaml
    components/<id>.yaml             # seven shared components
  docs/design/                       # Gantry: rulings for the seven components
  specimen/index.html, specimen.css  # living reference; the Airframe consumer
  specimen/generated/tokens.css      # Airframe output (committed)
  generated/tokens.json              # Airframe neutral JSON contract (committed)
  scripts/uijig.sh                   # pinned tool install + check/generate, Monti's pattern
  Makefile                           # ci, ci-ui, ui-generate
  .github/workflows/ci.yml
  docs/superpowers/specs/            # this document + mockup assets
```

- Tools: Airframe and Gantry, pinned by commit in `scripts/uijig.sh` exactly as Monti does (clone, verify object ID, `go build`, cache). Pin the newest Airframe commit at build time (≥ `6b45653`, which supports `hue-reserved` and `same-hue-across-appearances`). Starboard is not used: reef-ui has no screens or flows. *(My call.)*
- CI: one workflow running `make ci` (= `scripts/uijig.sh check`) with Go 1.27+.

## 5 · The Abyss look

Designed dark first. Near-black ink-blue surfaces, a glowing cyan accent. Light
is the crisp counterpart: white surfaces, deeper blue actions. Approved
reference: `assets/2026-11-30-abyss-components.html` (v4).

Appearance binding: runtime. The system setting decides by default, as in
Monti today *(agreed)*, with an explicit override attribute *(my call, from the
builder check)*:

```yaml
modes:
  appearance:
    values: [light, dark]
    base: light
    binding: runtime
    web:
      light: ":root[data-appearance='light']"
      dark:
        - "@media (prefers-color-scheme: dark) :root:not([data-appearance='light'])"
        - ":root[data-appearance='dark']"
```

Airframe writes base values to `:root` only, so forcing light works by the dark block excluding `[data-appearance='light']`.

This lets the specimen toggle appearance without restating any value, and
gives the apps a manual override for free if they ever want one; an app that
never sets `data-appearance` behaves exactly as today.

Starting values (OKLCH; L%, C, H) from the approved mockup. These are a
first pass: the builder tunes lightness only as needed to pass §6, keeping hues.

| Role | Dark | Light |
|---|---|---|
| canvas | 15% 0.03 265 | 98% 0.004 260 |
| surface | 19% 0.035 265 | white |
| surface-subtle | 17% 0.03 265 | 96.5% 0.006 260 |
| surface-raised | 23% 0.04 265 | white (+ elevation) |
| surface-selected | 24% 0.05 → accent hue | 94.5% 0.03 → accent hue |
| surface-navigation | 12% 0.03 265 | 98% 0.004 260 |
| scrim | 5% 0.02 265 / 0.6 | 30% 0.04 265 / 0.4 |
| ink | 93% 0.015 240 | 22% 0.04 265 |
| ink-muted | 72% 0.03 250 | 48% 0.03 265 |
| ink-navigation | 93% 0.015 240 | 22% 0.04 265 |
| ink-navigation-muted | 68% 0.04 250 | 46% 0.03 265 | 
| accent | 82% 0.13 205 | 48% 0.13 230 |
| accent-hover | 88% 0.12 205 | 42% 0.13 232 |
| accent-ink | 85% 0.12 205 | 45% 0.12 230 |
| on-accent | 15% 0.03 265 | white |
| border | 27% 0.04 265 | 91% 0.01 260 |
| border-strong | 40% 0.05 260 | 76% 0.02 260 |
| focus-ring | 84% 0.14 200 | 58% 0.14 220 |

Status tones (ink / surface / border):

| Tone | Hue | Dark | Light |
|---|---|---|---|
| neutral | 255–260 | 80% .02 / 24% .02 / 34% .03 | 45% .025 / 95.5% .008 / 88% .012 |
| active | 270 | 80% .10 / 25% .06 / 36% .09 | 45% .15 / 95% .03 / 87% .05 |
| success | 150–155 | 82% .15 / 25% .05 / 36% .08 | 43% .11 / 95% .04 / 86% .06 |
| attention | 65–85 | 85% .12 / 27% .05 / 38% .07 | 46% .10 / 96% .05 / 87% .08 |
| danger | 22 | 77% .14 / 26% .07 / 38% .10 | 49% .17 / 95.5% .03 / 87% .06 |
| awaiting-you | 330 | 80% .13 / 26% .07 / 38% .10 | 47% .16 / 95.5% .03 / 87% .06 |

Note the accent hue shifts 205 → 230 between dark and light in the mockup. The
`same-hue-across-appearances` invariant (§6) forbids that (limit 1°). **Builder's
call:** settle on one accent hue (in the 220–228 range) for both appearances
and tune lightness/chroma to keep the look; verify against the mockup. In-gamut light accents at
210–220 render teal, while the approved mockup's light accent renders deep blue
and its dark accent cyan, so the range is 220–228 and 224 serves both (every
primitive stays inside sRGB).

Primitives are named by hue family so `prefix-multiple-hues` (≤ 8° of hue per
name prefix) holds. The ranges above span more than 8° in places (attention
65–85°, inks/selection 235–265°), so families must be split (e.g. `abyss-*`
260–265, `tide-*` 235–250, `amber-*` and `ochre-*`); exact primitive names and
the split are the builder's call. Where a tone's ink/surface/border are
spread over a range, the builder may also pull them onto one hue.

## 6 · Roles

These are the semantic tokens apps read. Names are final unless the builder
check raises a conflict; Monti and Xenia map onto them in projects 3–4.

- **Surfaces:** `canvas`, `surface`, `surface-subtle`, `surface-raised`, `surface-selected`, `surface-navigation`, `scrim`
- **Ink:** `ink`, `ink-muted`, `ink-navigation`, `ink-navigation-muted`, `on-accent`
- **Accent:** `accent`, `accent-hover`, `accent-ink`
- **Lines:** `border`, `border-strong`, `focus-ring`
- **Status:** `status-<tone>-ink`, `status-<tone>-surface`, `status-<tone>-border` for tone ∈ `neutral, active, success, attention, danger, awaiting-you` (18 tokens)
- **Space:** `space-xs` 4px, `space-sm` 8px, `space-md` 12px, `space-lg` 16px, `space-xl` 24px, `page-inset` 24px (one value; narrow-layout insets are each app's business)
- **Shape:** `radius-small` 4px, `radius-medium` 6px, `radius-large` 8px, `radius-pill` 999px, `border-width` 1px, `focus-width` 2px, `focus-offset` 2px
- **Size:** `control-target` 44px (minimum hit target), `control-height` 36px (visual button/input height inside the target)
- **Type:** `font-body` (system-ui stack), `font-code` (ui-monospace stack), `text-compact` 11px, `text-small` 12px, `text-body` 14px, `text-title` 18px, `weight-regular` 400, `weight-strong` 600, `weight-heading` 650
- **Effects:** `elevation-raised`, `elevation-drag`, `opacity-unavailable` 0.45, `motion-fast` 120ms, `motion-normal` 200ms

`ink-navigation-muted` stays a separate role from `ink-muted` (it sits on a different surface and is tuned for it); the builder may alias them if the tuned values coincide. *(My call.)*

Pixel values above are my calls, taken from the two apps' current usage and the
mockup; the builder may express them in rem.

### Status mapping (agreed)

| reef tone | Xenia states today | Monti today |
|---|---|---|
| neutral | canceled, idle, sleeping, offline, removed, worktree retained (was indigo), unknown fallback | — |
| active | running, preparing | — |
| success | succeeded, completed, online, ready | — |
| attention | queued, cancel requested, interrupted, unknown, needs review, budget exhausted, blocked, never connected, needs setup | warning |
| danger | failed, revoked | danger |
| awaiting-you | awaiting approval, waiting | — |

The table is the reference projects 3–4 apply; reef-ui itself only defines the tones.

### Invariants (`design-system/invariants.yaml`), all `forEach: [appearance]`

Contrast ≥ 4.5 (text):
`ink`/`canvas`, `ink`/`surface`, `ink`/`surface-subtle`, `ink`/`surface-raised`,
`ink`/`surface-selected`, `ink-muted`/`surface`, `ink-muted`/`canvas`,
`ink-navigation`/`surface-navigation`, `ink-navigation-muted`/`surface-navigation`,
`ink-navigation`/`surface-selected`, `on-accent`/`accent`, `on-accent`/`accent-hover`,
`accent-ink`/`surface`, `accent-ink`/`canvas`, and each
`status-<tone>-ink`/`status-<tone>-surface`.

Contrast ≥ 3.0 (non-text UI): `focus-ring`/`canvas`, `focus-ring`/`surface`,
`border-strong`/`surface` (input outlines), `accent`/`surface-navigation`
(the selection chevron).

Hue rules:
- `same-hue-across-appearances` on `accent`, `accent-hover`, `accent-ink`, `focus-ring`.
- `hue-reserved` on the **accent hue** (224°, one hue in 220–228 for both appearances; tolerance 20°), `only: [accent, accent-hover, accent-ink, focus-ring, surface-selected]` and the primitives they alias. Intent: nothing but the accent family may look like the accent, so no status tone (in particular `active` at 270° and `awaiting-you` at 330°) can be mistaken for "clickable". `surface-selected` moves onto the accent hue (selection is an accent-family tint). *(My call, from the builder check: Airframe's `hue-reserved` flags every chromatic token near the reserved hue, so reserving the status hues would have flagged the whole ink-blue neutral family.)* `hue-reserved` checks every appearance regardless of `forEach`.

Dimension: `min-dimension` on `control-target` ≥ 44px.

## 7 · Shared components

Each gets `design-system/components/<id>.yaml` (noun, owned component tokens if
any, `ruling: '@ruling:<id>'`, implementation: `specimen/index.html`) and a
Gantry ruling in `docs/design/rulings/` with owner and
one `web` cell (Gantry cells are per platform; both appearances are covered by
the config's `appearances` list) and an assertion pointing at a specimen
check (§8). Rulings state what the
component must be; Airframe records do not restate it.

| id | Ruling content (what it must be) |
|---|---|
| `app-shell` | Navigation column on `surface-navigation` with a brand slot "reef · <app>" (the `·` in `accent`). Items in `ink-navigation-muted`; the selected item gets `surface-selected`, `ink-navigation`, `weight-strong`, and a **chevron on the right edge in `accent`** — no edge bar, no other selection mark (user's decision). Item label positions do not shift with selection. Narrow layouts are each app's business. |
| `button` | Three variants. Primary: `accent` fill, `on-accent` text, `accent-hover` on hover. Secondary: transparent, `accent-ink` text, `border-strong` outline. Danger: `status-danger-surface` fill, `status-danger-ink` text, `status-danger-border` outline. `control-height` visual height, `control-target` hit area, `radius-medium`. Unavailable: `opacity-unavailable`, no hover. Keyboard focus: `focus-ring` outline, `focus-width`, `focus-offset`. |
| `status-badge` | Pill (`radius-pill`), `text-compact`, `weight-strong`, tone ink/surface/border, leading dot in current colour; label text always present (colour is never the only signal). One of the six tones only. |
| `notice` | Banner: tone ink/surface/border, `radius-medium`, bold lead phrase then sentence. Toast: `surface-raised`, `ink`, `border`, `elevation-raised`, optional single action in `accent-ink`. Toasts never use status fills. |
| `form-field` | Label above in `weight-strong`; input on `surface` with `border-strong`; focus: `accent` border + `focus-ring`; error: `status-danger-ink` border and help text; help text in `ink-muted`, `text-compact`. |
| `panel` | Flat: `surface`, `border`, `radius-large`. Raised (dialogs, menus, popovers): `surface-raised` + `elevation-raised`, over `scrim` when modal. Code inside panels uses `font-code` on `surface-subtle`. |
| `focus-ring` | Every interactive element shows `focus-ring` at `focus-width`, `focus-offset` on keyboard focus (`:focus-visible`), never on pointer focus alone; never removed without replacement. Offset is `focus-offset` outside the element, except inside clipped containers such as navigation, where the ring is inset (negative `focus-offset`), and on text inputs, where it is `border-width` so the ring hugs the field. |

## 8 · Specimen

`specimen/index.html` + `specimen/specimen.css`: a static page, no build step,
showing every role swatch and the seven components in every state from the
mockup, in the current appearance, with a light/dark toggle that sets a
`data-appearance` attribute **for the specimen only** (apps use the system
setting). It reads only semantic roles — never primitives — so Airframe's
consumer rules (`primitive-read-by-consumer`, `reference-undeclared`,
`fallback-literal`, `literal-in-semantic`) apply to real code.

Gantry assertions: each ruling names a gate or test that holds it. Minimum
viable: a small Node script `scripts/check-specimen.mjs` (no dependencies)
that parses `specimen/specimen.css` and fails if, e.g., the selected nav item
declares a border/box-shadow edge mark, the chevron is not on the right, a
status badge lacks text, or `:focus-visible` is missing for an interactive
selector. Wired as a Gantry gate `specimen` with named checks. *(My call — the
builder may choose a different minimal assertion that Gantry accepts.)*

## 9 · Outputs

`airframe.yaml` has one platform, `web`: emit `css` →
`specimen/generated/tokens.css` and `json` → `generated/tokens.json`;
consumers `specimen/**/*.css`, `specimen/**/*.html`. Outputs are committed.

**No Swift, colorsets or XAML output in reef-ui, and no per-token `emit`
lists in the shared token files.** *(My call, from the builder check.)* Under
`extends`, each app emits its own platform outputs from the combined project,
so Xenia's macOS/Windows outputs belong to project 4. Per-token `emit` lists in
reef-ui would restrict every app's outputs, so filtering what a platform
receives is project 2's to design (per-app, not in shared tokens).

## 10 · Constraints passed to later projects

- An app reads reef roles and may add its own tokens; it never overrides a reef role value (project 2 must enforce this).
- App-owned tokens must not collide with reef role names (project 2 decides the mechanism: namespace or error).
- reef-ui's token files carry no per-token `emit` restrictions; per-platform filtering is per app (project 2).
- Airframe requires Swift colours to ship with a `.xcassets` colorset output; Xenia's macOS worker will need one to take the accent (project 4).
- Native workers keep OS styling; they take spacing and set the system accent/tint to reef `accent` where the OS allows (project 4).
- Monti's `reef-theme.ts` keeps mapping MUI's palette onto reef role variables (project 3).
- Until project 5, an app's component that needs a ruling cites one in its own repository.

## 11 · Left to the builder

- Primitive names and exact tuned values within §5's hues, to pass §6.
- The single accent hue for both appearances (§5 note).
- rem vs px expression of dimensions.
- The specimen's exact layout and the shape of its check script.
- GitHub owner/name for the repository.

## 12 · Verification

- `make ci` passes: `airframe fmt --check`, `build --check`, `lint --strict`; `gantry fmt --check`, `generate --check`, `lint --strict`, `sweep`; specimen gate with self-test (known-bad fixture fails).
- Specimen viewed in a browser in both appearances and compared with `assets/2026-11-30-abyss-components.html`; screenshots registered as Gantry evidence only if real captures are taken.
