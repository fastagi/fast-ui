# AI-ready design delivery (proposal)

How FastUI should give AI coding agents a design they can follow, so interfaces built with
FastUI do not collapse into the same generic layout. This is a plan, not a description of
existing work: nothing below is implemented unless the [roadmap](ROADMAP.md) milestone it belongs
to has shipped.

## Problems

Observed in our own work and in DESIGN.md-style catalogs (for example getdesign.md, viewed on
2026-12-15; no files or values from it are used here):

1. **Generic output.** Without a reference, agents reproduce one default layout and visual
   language. Swapping colors and fonts alone does not fix this; most of the sameness is in page
   structure and composition.
2. **Specs agents cannot read.** Design systems live in design tools or web docs. Tokens alone
   tell an agent *what* value to use but not *when not* to use it.
3. **No designer on the team.** People need to choose a style by description and preview, not by
   tuning values.
4. **Spec is not configuration.** A design document that does not produce the project's theme
   configuration drifts from the code.
5. **Installation friction.** Every manual step between "I like this style" and "my project uses
   it" loses users.

Business models built on top (templates, paid catalogs) are out of scope: per the
[architecture](ARCHITECTURE.md), accounts and payments belong to the separate website.

## Principle

Ship one versioned unit per style, generated from one source:

```text
tokens (JSON, source of truth)
   |
   +--> theme configuration (CSS variables, Tailwind theme; later native mappings)
   +--> DESIGN.md values (front matter)  +  hand-written prose (intent, rules)
   |
components and patterns (platform source) ---> registry item ---> consumer project
```

A catalog that only describes a style cannot keep the description and the components in step.
FastUI can, because the spec, the tokens, and the component source share one revision.

## Responses

### 1. Generic output → components and patterns, not just tokens

- Agents compose real components instead of redrawing buttons and tables each time.
- Each style documents **patterns**: the anatomy of a settings page, a dashboard, an empty state,
  with the common wrong layouts named as anti-patterns.
- Rules are written so an agent can apply them literally ("one accent action per view",
  "status color always paired with a label"). The do/don't table in
  [clean/DESIGN.md](../themes/clean/DESIGN.md) is the starting format.

### 2. Unreadable specs → DESIGN.md per style

- Each style has a `DESIGN.md`: YAML front matter for values and components with states, followed
  by prose explaining intent and limits. Draft: [Clean](../themes/clean/DESIGN.md).
- Values in the front matter are **generated from tokens**, never copied by hand. Prose is written
  by people. A check fails if the two disagree.
- Each component gets a short usage note: purpose, props, when to use, when not to.

### 3. No designer → choose by description

- Every style carries a one-line description, the products it suits, a preview, and its declared
  theme combinations (see [directions](../themes/DIRECTIONS.md)).
- Styles use original names and values. They do not imitate brands.
- Everything is MIT licensed, so consumers may commit the spec and components to their own
  repositories, modify, and redistribute them. Catalogs with restrictive file licenses cannot
  offer this.

### 4. Spec is not configuration → one export script

- A small script reads tokens and writes CSS variables and a Tailwind v4 theme for light and dark
  appearance, plus the generated values inside each `DESIGN.md`.
- Web only at first. Shared export tooling for mobile and desktop is extracted only after those
  implementations show what they need (roadmap milestone 3).

### 5. Installation friction → the existing shadcn registry

No custom CLI or MCP server (see [architecture](ARCHITECTURE.md)). The shadcn registry format
already covers what is needed, per its documentation:

- `registry:style` items carry `cssVars` (theme, light, dark) and `registryDependencies`, so one
  item can install the theme variables and the components a style needs.
- `registry:theme` items package a palette alone.
- `registry:file` items with a `target` write any file to a chosen path in the consumer project,
  which is how `DESIGN.md` reaches the project root.

Target experience: one `npx shadcn add <style-url>` installs the theme variables, the components,
and `DESIGN.md`, after which the consumer's agent follows that file on every change. This must be
verified in a clean consumer project before it is claimed (roadmap milestone 2).

### 6. "Make it look like this site" → reference intake

A common request is a URL plus "design it in this style". Answering it ad hoc each time gives
inconsistent results and risks copying someone else's brand. Instead, prepare the path in advance:

1. **Observe.** Record what is measurable on the reference page: light/dark, font roles, heading
   scale and tracking, control and card radii, density, elevation, accent usage, motion. Note the
   date, viewport, and browser; observations say nothing about other pages or platforms.
2. **Map.** Pick the nearest FastUI style and theme (for example a light, minimal page with
   near-black pill buttons maps to Clean + Neutral with a pill button variant and a monochrome
   accent).
3. **Adjust within the system.** Express differences as a small, named variant of that style:
   overrides of existing tokens only, chosen by FastUI, recorded with rationale.
4. **Deliver.** The result is the same unit as any style: tokens, generated configuration, and a
   `DESIGN.md` noting "inspired by <URL>, observed <date>".

Guardrails: no logos, illustrations, copy, screenshots, code, or exact brand values from the
reference; commercial fonts are replaced with open-licensed ones; the result must not be
mistakable for the reference brand. Common requests can be prepared ahead of time as variants, so
most references map to something that already exists.

## Plan

Within roadmap milestone 1 (one complete Web slice):

1. Merge the draft palette, typography, and shape tokens. Add the missing roles: text on accent
   (`accent.on`), motion durations and easings, and control heights.
2. Write the export script: tokens → CSS variables, Tailwind theme, and `DESIGN.md` values, with a
   check that generated files match the tokens.
3. Build Clean + Neutral as the first runnable example: a few base components and one settings
   pattern, verified for keyboard/focus, appearance, responsive behavior, and reduced motion.

Within milestone 2 (distribution):

4. Package Clean as a shadcn `registry:style` item including `DESIGN.md`, and verify a one-command
   install into a clean consumer project.
5. Add per-component usage notes and pattern documentation for agents.

## Open questions

- Should `DESIGN.md` describe one style with theme roles (current draft), or be generated per
  style/theme pair with resolved values for agents that cannot follow references?
- Where should patterns live: inside each style's `DESIGN.md`, or as separate documents shared
  across styles?
- How is agent output evaluated, beyond human review, to show that the spec actually reduces
  generic layouts?
