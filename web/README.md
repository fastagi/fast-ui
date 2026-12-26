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
2. Choose a theme with `data-fu-theme` on `<html>`: `clean` (the standard style), `mist` for dense
   admin pages, or `sand` for roomy chat pages. `data-fu-accent="pine"` or `"plum"` next to it swaps
   only the main color. Add the class `dark` for dark mode. Menus and dialogs open at the end of
   `<body>`, so they follow the theme on `<html>`, not one set on a smaller block.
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
| `components/kit` | 51 general components from another project, unchanged, with their MIT license |
| `components/blocks` | Whole pages built from them: inbox, workbench, tasks, devices, their frame, and a list-and-detail layout that takes a product's own cards |
| `gallery` | The local documentation site. Its data is invented. `live.tsx` holds the moving library previews |
| `scripts` | Build `styles/fastui.css` from [tokens](../tokens/README.md), and install files from source |

`styles/fastui.css` and `gallery/public/r` are generated. Do not edit them.

## Design spec

`gallery/spec.ts` holds the rules for buttons, heights, corners, spacing, type, color, icons and motion.
The site shows them at `/spec` and serves them to coding agents at `/spec.md`. `tests/spec.test.tsx`
fails when a component writes a corner, text size, spacing, duration or color outside of them.

## Third-party components

The files in `components/kit` come from <https://github.com/flohoeller/affectui> at commit
`d44654c`, MIT, copyright Florian Höller (adfects). Do not edit them, so they can be compared and
updated. Every install carries the `LICENSE` file along; keep it.

affectUI Pro items are not here. Their license forbids shipping them in a component library, so do
not add or rebuild them. FastUI's own components are written from scratch. Kit components keep their own fixed sizes (13px
text, 28px buttons), one step smaller than the clean theme (14px text, 32px buttons).

## Checks

`pnpm typecheck`, `pnpm test`, and `pnpm build`.

Verified: installing into an empty Tailwind 4 project and type-checking it there; the class names
against Tailwind 3.4; layout at 390 and 1440 pixels in Chromium.
Not verified: a product running on Tailwind 3.4, Safari and Firefox, real phones, screen readers,
and real Chinese input methods. See [architecture](../docs/ARCHITECTURE.md).

## Build the site

```bash
SITE_URL=https://your-domain.example pnpm build
```

`dist/` then holds one finished HTML page per component with its own title, description and structured
data, the same content as Markdown (`/components/task-card.md`), `llms.txt`, `llms-full.txt`,
`robots.txt`, `sitemap.xml` and the shadcn registry under `/r`. `gallery/pages.ts` is the single list
behind all of them. Without `SITE_URL` the install addresses point to localhost, and the sitemap and
canonical links are left out.
