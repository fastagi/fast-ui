# Style and theme directions (draft)

Candidate visual directions for FastUI. This is a design proposal, not an implementation:
no style below has tokens, components, or verified contrast yet. Following the
[roadmap](../docs/ROADMAP.md), the first Web slice ships one style with light and dark
appearance; the others wait until that slice works.

Terms follow the [architecture](../docs/ARCHITECTURE.md): a **style** fixes shape, typography,
density, elevation, and motion; a **theme** fixes semantic colors and light/dark values. A style
and a theme combine only where the combination is declared below.

## Sources and limits

Directions were derived on 2026-12-15 by viewing the public home pages of the sites listed under
each style. They are references for mood and structure only:

- No code, asset, screenshot, font file, or exact brand value from these sites is copied here.
  Several are commercial products or carry "all rights reserved" notices.
- Concrete values (colors, radii, sizes, fonts) are chosen by FastUI and recorded in `tokens/`
  with their own rationale. Fonts must be open-licensed; commercial display faces seen on
  reference sites are not candidates.
- Observations come from one desktop viewport in one browser. They say nothing about mobile,
  native platforms, or accessibility.

## Styles

### Clean

Neutral, quiet, content-first. The default candidate for the first Web slice.
Draft specification: [clean/DESIGN.md](clean/DESIGN.md).

- **Shape:** small radii (about 6–8 px on controls, slightly larger on cards); hairline borders
  instead of shadows.
- **Typography:** one neutral sans-serif for UI and headings; modest heading sizes and weights.
- **Density:** medium; consistent spacing scale, no oversized hero type inside components.
- **Elevation:** mostly flat; one subtle shadow level for overlays.
- **Motion:** short, functional transitions (state changes, overlays); nothing decorative.
- **References:** affectui.com, inspora.design.

### Soft

Rounded and airy, for marketing surfaces and consumer apps.

- **Shape:** fully rounded (pill) buttons and inputs; large card radii (about 20–24 px).
- **Typography:** large display headings with tight negative tracking; regular UI text size.
- **Density:** low; generous padding and section spacing.
- **Elevation:** translucent ("glass") navigation and layered cards; requires a solid fallback
  where blur is unavailable or reduced transparency is requested.
- **Motion:** gentle eased transitions; optional parallax limited to non-essential decoration.
- **References:** horizonx.so, appllama.io.

### Glow

Dark-first, expressive, aimed at AI and agent interfaces.

- **Shape:** medium radii (about 8–12 px); borders can carry gradient or animated highlights.
- **Typography:** neutral sans-serif for UI, optionally a lighter-weight display face.
- **Density:** medium.
- **Elevation:** expressed through light (glows, gradient halos) rather than shadows.
- **Motion:** the most motion-heavy style (border beams, pulsing indicators, ambient gradients).
  Every effect needs a defined reduced-motion state that keeps meaning (for example a static
  highlight instead of a moving beam), and effects must not be the only carrier of status.
- **Appearance:** dark is primary; a light variant must be designed explicitly, not inverted.
- **References:** libraries.dev, one.design.

### Dense

Compact and data-heavy, for dashboards and admin tools.

- **Shape:** small radii (about 6–10 px); visible table and grid structure.
- **Typography:** UI sans-serif with a declared CJK fallback (Simplified Chinese at minimum);
  tabular figures for numbers.
- **Density:** high; compact control heights and row spacing, with a documented minimum target
  size for touch platforms.
- **Elevation:** flat panels separated by borders and background steps.
- **Motion:** minimal; data updates should not animate layout.
- **Color needs:** a categorical data palette and distinct status colors, both checked for
  contrast and color-vision deficiency.
- **References:** boardui.com.

## Themes

Themes are palettes. They reference semantic roles and are independent of style.

| Theme | Character | Appearances |
| --- | --- | --- |
| Neutral | Gray scale, single restrained accent | light, dark |
| Slate | Cool blue-gray scale, single accent | light, dark |
| Warm Dark | Deep gray base with a warm cream/peach accent | dark first; light to be designed |
| Spectrum | Dark base with multi-hue gradient accents for highlights | dark |

`Neutral` and `Slate` correspond to the draft palette proposed on the `feat/palette-tokens`
branch. `Warm Dark` and `Spectrum` are new proposals with no tokens yet; Warm Dark takes its
mood from appllama.io and Spectrum from libraries.dev.

## Proposed combinations

Nothing below is supported until implemented and verified. The table only states intent.

| Style | Neutral | Slate | Warm Dark | Spectrum |
| --- | --- | --- | --- | --- |
| Clean | first slice | planned | — | — |
| Soft | planned | planned | planned | — |
| Glow | — | — | planned | planned |
| Dense | planned | planned | — | — |

## Open questions

- Which style ships first: Clean (lowest risk, matches current palette work) or another?
- Do Glow effects belong in this style system, or in a separate effects module that any style
  can opt into?
- Is Warm Dark a theme of its own, or an accent option within Neutral?
- What contrast target applies to all themes (for example WCAG 2.2 AA for text and controls)?
