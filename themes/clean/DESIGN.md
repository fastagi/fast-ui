---
name: fastui-clean
kind: style
schemaVersion: 0.1.0
status: draft
description: >-
  Neutral, quiet, content-first UI style. Flat surfaces separated by hairline borders, one
  neutral sans-serif, medium density, short functional motion. Color comes from the active
  theme; the style never hard-codes hex values.
themes:
  default: neutral
  planned: [neutral, slate]
appearance: [light, dark]

# Colors are theme roles, not values. Resolved values live in the theme's palette tokens
# (draft: tokens/palette.json on the feat/palette-tokens branch).
colors:
  canvas: "{theme.bg.app}"
  sidebar: "{theme.bg.sidebar}"
  surface: "{theme.bg.surface}"
  hover: "{theme.bg.hover}"
  active: "{theme.bg.active}"
  hairline: "{theme.border.subtle}"
  hairline-strong: "{theme.border.strong}"
  ink: "{theme.text.primary}"
  ink-muted: "{theme.text.secondary}"
  ink-subtle: "{theme.text.tertiary}"
  accent: "{theme.accent}"
  on-accent: "{theme.accent.on}"
  focus-ring: "{theme.accent}"
  status-running: "{theme.status.running}"
  status-success: "{theme.status.success}"
  status-warning: "{theme.status.warning}"
  status-error: "{theme.status.error}"

typography:
  family:
    ui: "{font.ui}"
    mono: "{font.mono}"
  # One family for UI and headings. Sizes and line heights in px; tracking in em.
  page-title:   { size: 30, lineHeight: 36, weight: 600, tracking: -0.02 }
  section-title: { size: 20, lineHeight: 28, weight: 600, tracking: -0.01 }
  card-title:   { size: 16, lineHeight: 24, weight: 600, tracking: 0 }
  body:         { size: 14, lineHeight: 20, weight: 400, tracking: 0 }
  body-strong:  { size: 14, lineHeight: 20, weight: 500, tracking: 0 }
  label:        { size: 13, lineHeight: 20, weight: 500, tracking: 0 }
  caption:      { size: 12, lineHeight: 16, weight: 400, tracking: 0 }
  code:         { family: mono, size: 13, lineHeight: 20, weight: 400, tracking: 0 }
  numbers: tabular

rounded:
  badge: 4
  control: 6
  menu: 8
  card: 12
  dialog: 16
  pill: 9999

spacing:
  base: 4
  scale: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80]
  control-gap: 8
  field-gap: 16
  card-padding: 20
  section-gap: 32
  page-padding: 24

density:
  control-height: { sm: 28, md: 32, lg: 40 }
  control-padding-x: { sm: 10, md: 12, lg: 16 }
  table-row-height: 40
  icon-size: { sm: 14, md: 16, lg: 20 }

elevation:
  card: flat
  input: flat
  menu: floating
  drawer: overlay
  dialog: modal
  toast: floating

motion:
  duration: { instant: 0, fast: 120, base: 160, slow: 240 }
  easing:
    standard: cubic-bezier(0.2, 0, 0, 1)
    enter: cubic-bezier(0, 0, 0, 1)
    exit: cubic-bezier(0.3, 0, 1, 1)
  reduced: opacity-only

components:
  button-primary:
    background: "{colors.accent}"
    text: "{colors.on-accent}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
    height: "{density.control-height.md}"
    states:
      hover: { background: "accent, 8% toward ink" }
      active: { background: "accent, 14% toward ink" }
      disabled: { opacity: 0.5 }
  button-secondary:
    background: "{colors.surface}"
    text: "{colors.ink}"
    border: "1px {colors.hairline-strong}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
    height: "{density.control-height.md}"
    states:
      hover: { background: "{colors.hover}" }
      active: { background: "{colors.active}" }
      disabled: { opacity: 0.5 }
  button-ghost:
    background: transparent
    text: "{colors.ink-muted}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
    height: "{density.control-height.md}"
    states:
      hover: { background: "{colors.hover}", text: "{colors.ink}" }
      active: { background: "{colors.active}" }
  button-destructive:
    background: "{colors.status-error}"
    text: "{colors.on-accent}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
    height: "{density.control-height.md}"
  text-input:
    background: "{colors.surface}"
    text: "{colors.ink}"
    placeholder: "{colors.ink-subtle}"
    border: "1px {colors.hairline-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: "{density.control-height.md}"
    states:
      hover: { border: "1px {colors.ink-subtle}" }
      focus: { border: "1px {colors.accent}", ring: "{components.focus-ring}" }
      invalid: { border: "1px {colors.status-error}" }
      disabled: { background: "{colors.hover}", text: "{colors.ink-subtle}" }
  switch:
    track-off: "{colors.active}"
    track-on: "{colors.accent}"
    thumb: "{colors.surface}"
    rounded: "{rounded.pill}"
    size: 36x20
  checkbox:
    border: "1px {colors.hairline-strong}"
    checked: "{colors.accent}"
    rounded: 4
    size: 16
  card:
    background: "{colors.surface}"
    border: "1px {colors.hairline}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
    elevation: "{elevation.card}"
  status-badge:
    background: "{colors.hover}"
    text: "{colors.ink}"
    dot: "{colors.status-*}"
    typography: "{typography.caption}"
    rounded: "{rounded.badge}"
    height: 20
  table:
    header-text: "{colors.ink-muted}"
    header-typography: "{typography.label}"
    row-height: "{density.table-row-height}"
    divider: "1px {colors.hairline}"
    row-hover: "{colors.hover}"
  menu:
    background: "{colors.surface}"
    border: "1px {colors.hairline}"
    rounded: "{rounded.menu}"
    elevation: "{elevation.menu}"
    item-height: "{density.control-height.md}"
    item-hover: "{colors.hover}"
  dialog:
    background: "{colors.surface}"
    rounded: "{rounded.dialog}"
    elevation: "{elevation.dialog}"
    padding: 24
    scrim: "ink at 40% (light) / black at 60% (dark)"
  tabs:
    text: "{colors.ink-muted}"
    selected-text: "{colors.ink}"
    indicator: "2px {colors.ink}"
  focus-ring:
    width: 2
    offset: 2
    color: "{colors.focus-ring}"
---

# Clean — FastUI style (draft)

> Draft. No component implements this style yet, and no value below has been checked for
> contrast or rendered on any platform. Values marked as roles resolve through the active theme.

## Overview

Clean is FastUI's quiet default: the interface steps back so content and data carry the page.
Surfaces are flat and separated by hairline borders rather than shadows. One neutral sans-serif
serves both UI text and headings. Density is medium — compact enough for tools, roomy enough for
settings and forms. Motion only confirms that something changed.

Clean is the planned style for the first Web slice (see [directions](../DIRECTIONS.md)). It is
paired with the Neutral theme by default and with Slate as a planned alternative.
Variants override a few Clean values: [Mono](variants/mono.md) (draft).

## Color

The style names roles; the theme supplies values.

- **Canvas and surfaces.** `canvas` is the page; `surface` is anything that sits on it (cards,
  inputs, menus). `sidebar` is one step off the canvas for navigation regions.
- **Interaction fills.** `hover` and `active` are the only fills used for pointer feedback.
  Do not invent intermediate grays.
- **Text.** `ink` for primary text, `ink-muted` for secondary text and table headers,
  `ink-subtle` for placeholders and disabled text only — never for content people must read.
- **Accent.** One accent, used for primary actions, selection, links, and focus. It is never
  decorative: no accent backgrounds on sections, no accent icons for ornament.
- **Status.** Running, success, warning, and error always pair a color with a text label or
  icon. Color alone never carries status.

## Typography

- One UI family with a CJK fallback in the stack (Simplified Chinese at minimum); a monospace
  family for code, IDs, and keyboard shortcuts.
- The largest in-app size is `page-title` (30px). Marketing-sized display type does not belong in
  Clean components.
- Weights stay between 400 and 600. Use 500 for labels and buttons, 600 for titles.
- Line heights are multiples of 4px. Numbers in tables and metrics use tabular figures.

## Shape and spacing

- Radius grows with the size of the element: badges 4, controls 6, menus 8, cards 12,
  dialogs 16. Pills only for switches, avatars, and tab indicators.
- When rounded shapes nest, inner radius equals outer radius minus the gap between them.
- All spacing comes from the 4px scale. Controls in a row are 8px apart, fields 16px, sections
  32px.

## Density

Default control height is 32px, with 28px (compact toolbars) and 40px (primary forms, touch-first
layouts) as alternatives. Table rows are 40px. Platform implementations must still meet their
own minimum target sizes; on touch platforms the visual control can stay small while the hit
area grows.

## Elevation

Clean is flat by default. Cards and inputs use a border, not a shadow. Shadows appear only on
layers that float above content: menus and toasts (floating), drawers (overlay), and dialogs
(modal). In dark appearance, shadows are paired with a faint light outline because shadows alone
are barely visible.

## Motion

- Durations: 120ms for hover and press feedback, 160ms for small state changes, 240ms for
  overlays entering or leaving.
- Easing: `standard` for state changes, `enter` for things appearing, `exit` for things leaving.
- Nothing loops, pulses, or moves on its own. Layout does not animate when data updates.
- With reduced motion requested, transitions become instant or opacity-only; no element moves
  or scales.

## Components

The front matter lists the starting component set: buttons (primary, secondary, ghost,
destructive), text input, switch, checkbox, card, status badge, table, menu, dialog, tabs, and the
shared focus ring. Each lists its rest state and the states that differ from it.

- Every interactive component shows a visible focus ring for keyboard focus: 2px accent, 2px
  offset.
- Disabled controls lower opacity or switch to `ink-subtle`, and are skipped by keyboard
  navigation only where the platform convention does so.
- Destructive buttons are reserved for irreversible actions and are never the default button in
  a dialog.

## Do and don't

| Do | Don't |
| --- | --- |
| Separate regions with `hairline` borders and spacing | Stack shadows to create hierarchy |
| Use the accent once per view for the main action | Color several buttons with the accent |
| Keep icons at 16px beside 14px text | Mix icon sizes within one row |
| Pair every status color with a label | Rely on red/green alone |
| Take every value from the scales above | Introduce one-off sizes, radii, or grays |

## Platform notes

This document describes design intent. Each platform maps it explicitly:

- **Web:** CSS custom properties or Tailwind theme values generated from tokens, not written by
  hand.
- **Mobile / desktop:** units, font fallback, focus behavior, and minimum target sizes follow the
  platform; differences from this document are recorded beside the implementation.

Nothing here claims that any platform supports Clean today.
