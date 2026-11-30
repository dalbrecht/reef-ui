# reef-ui

Monti and Xenia are two tools in one family, and reef-ui is the repository that owns their shared look: **Abyss**. It holds one named, typed set of reef roles in light and dark, the invariants that prove them, and the component rulings both apps build on, as a standalone Airframe + Gantry project, so a person moving between the apps feels they are using one product family.

See `docs/superpowers/specs` for the design and `docs/superpowers/plans` for the implementation plan.

## Roles

Apps read semantic roles only (surfaces, ink, accent, lines, six status tones, space, shape, size, type, effects), never primitives or colour literals. The full role list and the invariants that prove them (contrast, one accent hue across appearances, reserved hue, minimum target size) are in spec section 6, `docs/superpowers/specs/2026-11-30-reef-ui-design.md`. The tokens live in `design-system/`; the checked-in outputs are `specimen/generated/tokens.css` and `generated/tokens.json`.

## Viewing the specimen

Open `specimen/index.html` directly in a browser (a `file://` URL works; no server or build step). The page follows the system appearance by default, and its toggle cycles system, dark and light. To force one, append `#appearance=dark`, `#appearance=light` or `#appearance=system` to the URL.

## Commands

- `make ui-tools`: install the pinned Airframe and Gantry CLIs (requires Go 1.27+).
- `make ui-generate`: format the sources and regenerate the checked-in outputs. Never hand-edit generated files.
- `make ci`: the Node tests plus the Airframe and Gantry checks and gates, exactly what CI runs. Set `UIJIG_BASE_REF` to change the base ref Gantry compares against (default `origin/main`).

## Consuming reef-ui

Apps will consume reef-ui through Airframe `extends` as a pinned, read-only base layer. That is project 2 of 5 and is not yet available.

Airframe does not emit `color-scheme`: an app that sets `data-appearance` must set `color-scheme` to follow it (`light dark` by default, `light` or `dark` when forced), as `specimen/specimen.css` does, so form controls and scrollbars match.
