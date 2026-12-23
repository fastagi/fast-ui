# Web

React and TypeScript components for products where people work with AI agents, styled with
Tailwind CSS and built on Radix primitives. Public marketing pages do not live here.

## Run the gallery

```bash
cd web && pnpm install && pnpm dev
```

Open <http://localhost:5180>. Every component page has a live preview, parameters that rewrite the
example code, the component source, an install command, and a prompt to paste into a coding agent.

## Use it in a product

Keep the gallery running, then run this in a project that already has shadcn set up:

```bash
pnpm dlx shadcn@latest add http://localhost:5180/r/decision-card.json
```

1. Import `styles/fastui.css` once in the root layout.
2. Choose a theme with `data-fu-theme` on `<html>`: `graphite`, `mist`, `pine`, `plum` or `sand`.
   Add the class `dark` for dark mode.
3. On Tailwind 3.4, add the variant that gives touch screens larger targets:

```js
// tailwind.config.js
plugins: [({ addVariant }) => addVariant('pointer-coarse', '@media (pointer: coarse)')]
```

The project needs `cn` in `lib/utils.ts` and `lucide-react` 0.462 or newer; `shadcn init` adds both,
and installing a component leaves them alone. React 19 is required.

## Layout

| Path | Holds |
| --- | --- |
| `components/fastui` | Primitives and agent components. They take data and callbacks, never fetch |
| `components/blocks` | Whole pages built from them: inbox, workbench, tasks, devices, their frame, and a list-and-detail layout that takes a product's own cards |
| `gallery` | The local documentation site. Its data is invented |
| `scripts` | Build `styles/fastui.css` from [tokens](../tokens/README.md), and install files from source |

`styles/fastui.css` and `gallery/public/r` are generated. Do not edit them.

## Checks

`pnpm typecheck`, `pnpm test`, and `pnpm build`.

Verified: installing into an empty Tailwind 4 project and type-checking it there; the class names
against Tailwind 3.4; layout at 390 and 1440 pixels in Chromium.
Not verified: a product running on Tailwind 3.4, Safari and Firefox, real phones, screen readers,
and real Chinese input methods. See [architecture](../docs/ARCHITECTURE.md).
