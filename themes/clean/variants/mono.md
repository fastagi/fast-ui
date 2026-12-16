---
name: fastui-clean-mono
kind: style-variant
extends: fastui-clean
schemaVersion: 0.1.0
status: draft
description: >-
  Clean with a monochrome accent and pill-shaped actions. Primary actions are filled with the
  ink color, secondary actions are tinted rather than outlined, and badges and navigation items
  are pills. Everything not listed here is inherited from Clean.
inspiredBy:
  url: https://www.affectui.com/
  observed: "2026-12-16"
  scope: home page, one desktop viewport, light appearance, one browser
themes:
  default: neutral
  planned: [neutral, slate]
appearance: [light, dark]

# Overrides only. Keys mirror themes/clean/DESIGN.md.
colors:
  accent: "{theme.text.primary}"
  on-accent: "{theme.bg.surface}"
  focus-ring: "{theme.text.primary}"
  link: "{theme.text.primary}"

rounded:
  button: "{rounded.pill}"
  badge: "{rounded.pill}"
  nav-item: "{rounded.pill}"

components:
  button-secondary:
    background: "{colors.hover}"
    border: none
    states:
      hover: { background: "{colors.active}" }
  button-ghost:
    rounded: "{rounded.pill}"
  status-badge:
    rounded: "{rounded.pill}"
    border: "1px inset {colors.hairline}"
  nav-item:
    text: "{colors.ink-muted}"
    rounded: "{rounded.nav-item}"
    height: "{density.control-height.md}"
    states:
      hover: { background: "{colors.hover}", text: "{colors.ink}" }
      selected: { background: "{colors.hover}", text: "{colors.ink}" }
  link:
    text: "{colors.link}"
    decoration: underline
---

# Clean · Mono — variant (draft)

> Draft. Nothing implements this variant yet, and no value has been checked for contrast or
> rendered on any platform. It is the first worked example of the reference-intake process in
> [AI-ready design](../../../docs/AI-READY-DESIGN.md).

## 1. Observe

Measured on the reference home page (one desktop viewport, light appearance). These are notes
about structure, not values to copy:

| Aspect | Observation |
| --- | --- |
| Appearance | Light; white canvas, near-black text |
| Type | One neutral sans-serif for everything; small UI text, large tight hero heading |
| Actions | Every button and navigation link is a pill; primary is filled near-black |
| Secondary actions | Translucent gray fill, no border |
| Badges | Pill with a faint inset ring |
| Cards | Medium radius with a very faint border; nested inner radius follows the outer one |
| Accent | No chromatic accent in the interface; color appears only in illustrations |
| Motion | Short opacity, background, and transform transitions (under 200 ms) |

## 2. Map

Nearest FastUI style: **Clean** (flat, hairline borders, one sans-serif, short functional
motion). Nearest theme: **Neutral**. The reference matches Clean on canvas, typography, density,
elevation, card treatment, and motion, so none of those change.

## 3. Adjust within the system

Four differences, each expressed as an override of an existing Clean value:

1. **Monochrome accent.** `accent` resolves to the theme's primary text color, so the primary
   action is ink-filled. Selected controls (checkbox, switch, tab indicator) follow.
2. **Pill actions.** Buttons, navigation items, and badges use `rounded.pill`. Inputs, menus,
   cards, and dialogs keep Clean's radii, so containers still read as containers.
3. **Tinted secondary.** Secondary buttons use the `hover` fill without a border, which keeps a
   row of pills from looking like a row of outlines.
4. **Underlined links.** With no chromatic accent, links are distinguished by underline rather
   than color.

Values are FastUI's own: radii, sizes, and colors come from Clean and the active theme, not from
the reference. The reference's smaller body size and its exact radii were deliberately not
adopted.

## Consequences to check

- **Status colors stay chromatic.** Running, success, warning, and error keep their theme colors;
  a monochrome accent must not make status monochrome.
- **Focus visibility.** The focus ring uses the ink color; check it against both the canvas and an
  ink-filled primary button (the 2px offset is what separates them).
- **Dark appearance.** The primary button becomes light-filled with dark text. Check that it still
  reads as the main action next to tinted secondaries.
- **Accent conflicts.** With the accent equal to text color, "selected" and "plain text" share a
  color; selection must also be shown by fill, weight, or an indicator.

## Guardrails

No logos, illustrations, copy, screenshots, code, fonts, or exact brand values were taken from
the reference. The variant must remain recognizably FastUI Clean and must not be presented as, or
mistaken for, the reference product.
