# Component Framework

Status: draft. Nothing here is implemented, published, or verified yet.

This proposal describes how FastUI web components are layered, what agent-specific concepts they
model, and how a product composes them. The first consumer is ZGI's agent workforce console; the
library stays generic and open source.

## Why

Agent products repeat the same interface problems: run status, steps, tool calls, approvals,
acceptance checks, diffs, devices, and streaming conversation. Without shared components each
screen invents its own pill, dot, timeline, and empty state. Coding agents then copy whichever
variant they saw last.

The first consumer shows this today: three separate status badge systems, several one-off status
pills and dots, four timeline implementations, four Markdown renderers, two composers, and two
token systems. Roughly thirty status strings already collapse into five colors by hand.

## Goals

- One visual language for agent work, starting with the [Clean](../themes/clean/DESIGN.md) style
  and its [Mono](../themes/clean/variants/mono.md) variant.
- A small set of generic agent concepts with closed status sets, so components stay reusable.
- Every component ships with source and a short usage note an AI coding agent can follow.
- Components drop into existing React + Tailwind + shadcn projects, including Tailwind 3.4.

## Non-goals

- Product business data, API clients, authentication, or routing inside components.
- A universal widget wrapper, plugin engine, custom renderer, CLI, or MCP server.
- Mobile and desktop implementations in this milestone.

## Anti-goals

- Copying third-party source without a license that allows it. affectUI's free items are MIT and
  live unchanged, with their license, in `web/components/affectui`. Its Pro items may not appear in
  any component library, so they are neither copied nor rebuilt.
- A component that needs a product's status strings to render. Mapping stays in the product.

## Layers

Each layer depends only on the layers below it.

```text
5  screens        product-owned: project workbench, board, inbox, devices
4  blocks         decision queue, run detail, workbench layout, device list
3  agent          run, step, tool call, decision, check, diff, device, message
2  primitives     button, badge, card, field, dialog, menu, empty state (Radix-based)
1  tokens         color roles, type, radius, spacing, motion, status tones
```

FastUI owns layers 1 to 4. Layer 5 lives in the product and is shown in examples only.

## Status tones

All status color comes from six tones. A tone defines a soft fill, a text color, and a dot color
for light and dark themes.

| Tone      | Meaning                                   | Dot behavior |
|-----------|-------------------------------------------|--------------|
| neutral   | idle, queued, paused, skipped, scheduled  | static       |
| running   | work in progress                          | pulses       |
| success   | done, passed, merged, online              | static       |
| warning   | degraded, stale, rate limited, at risk    | static       |
| danger    | failed, blocked, conflict, revoked        | static       |
| attention | waiting on a person                       | static       |

`attention` is separate from `warning` because "needs you" is the most important signal in an
agent console and must not be confused with a degraded state. It uses amber; the Mono accent
stays near-black, so primary actions and attention never share a color.

Pulsing stops under reduced motion; the dot stays visible.

## Agent concepts

Components model these concepts with closed status sets. Products map their own values onto them.

| Concept   | Status set                                                        |
|-----------|-------------------------------------------------------------------|
| Run       | queued, running, waiting, succeeded, failed, paused, cancelled    |
| Step      | pending, active, waiting, done, skipped, failed                   |
| Tool call | running, done, failed; kind: read, edit, execute, search, other   |
| Decision  | open, approved, rejected, expired                                 |
| Check     | pending, passed, failed, manual, accepted with defect, skipped    |
| Device    | online, busy, stale, offline, revoked                             |
| Message   | queued, streaming, done, failed; author: person, agent, system    |
| Diff line | add, del, hunk, meta, context                                     |

Each status maps to one tone inside FastUI. A product keeps a table from its own status strings to
these sets, for example `needs_you → Run.waiting` or `quota_paused → Run.paused`.

## Components, first slice

The first slice covers the decision queue and run detail paths.

Primitives:

- Button: primary pill (Mono), secondary filled, ghost, danger; sm, md, lg.
- StatusBadge: tone, label, optional dot or icon, optional count up to 99+.
- StatusDot: tone, pulsing when running.
- Card: header with title, quiet line and action; body; footer; selectable.
- EmptyState: icon, title, one line, one action.

Agent components:

- DecisionCard: one card for every "needs you" kind. Slots for kind label, title, context,
  evidence, and up to three actions. Kinds are product-defined strings with an icon.
- RunTimeline: ordered steps with status, duration, and nested tool calls. Also used for issue
  and spec history by passing events instead of steps.
- ToolActivity: a log row per tool call with kind icon, target, duration, and expandable output.
  Shows connection state: connecting, live, reconnecting, failed.
- CheckList: acceptance criteria with status, evidence link, and a summary count.
- DiffView: unified patch lines with gutters and hunk headers; no syntax engine in this slice.
- DeviceStatus: device name, status dot, current task, last seen.
- Composer: multiline input, attachments slot, send and stop, slash command hint.
- ThinkingIndicator: a small pill with a spinner and a label that rolls through phases.

Blocks for examples: decision queue, run detail, workbench layout.

## Usage notes for agents

Each component gets a note beside its source:

```text
Use when      the situations it exists for
States        every visual state and the prop that sets it
Don't         the misuse most likely from a coding agent
Composition   which components it sits inside or contains
```

Notes reference token and tone names, never raw colors.

## Distribution

Source lives in `web/`. Installable items use the shadcn registry format and are generated from
that source, never hand-copied. Components use CSS variables and plain Tailwind utility classes so
both Tailwind 3.4 and 4 consumers can use them; the exact supported versions are recorded only
after both are demonstrated.

## Plan

1. Static preview of the first slice in Clean + Neutral and Mono, light and dark.
2. Review the preview; settle tones, density, and the decision card.
3. Implement the slice in `web/` with a runnable example and usage notes.
4. Try the slice in the first consumer's decision queue; record what had to change.

## Open questions

- Should `attention` amber be shared by every theme, or tuned per theme?
- Does the decision card need a compact row form for dense queues?
- Is one timeline component enough for runs, issues, and specs, or do events need their own?
