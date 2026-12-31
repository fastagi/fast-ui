# Web

React and TypeScript components for products where people work with AI agents, styled with
Tailwind CSS and built on Radix primitives. Public marketing pages do not live here.

## Foundations

See the [Foundations 2.0 checklist](../docs/FOUNDATIONS-2.md) for color inspection, theme controls and the local browser regression check.

## Interactive motion

Open [Motion](http://127.0.0.1:5180/motion) for sixteen hands-on examples. Filter by task,
preview at normal or half transition speed, adjust the theme, reset individual examples
or copy their source and install command. The gallery respects reduced motion.
Waveforms and transfers use simulated data only. See the [review checklist](../docs/MOTION-GALLERY.md)
for behavior, test scope and limitations.

## FastUI extensions

Use the [extension gallery](http://127.0.0.1:5180/?collection=extensions) to browse 82 original Web examples.
Each preview shares its TSX file with the copy action and generated Markdown. Six installable modules
cover records, selection, arrangement, layers, visuals and conversation. Import the generated
FastUI stylesheet once. Component colors, density, corners and motion follow the existing theme.
The existing third-party Kit is a separate collection.

See [component review](../docs/WEB-COMPONENT-REVIEW.md) for per-control comparisons and limitations.
Local upload previews use an abortable timer. Tool settings never connect to a server. Media
controls read a file only after selection and release its object URL on replacement or unmount.

## Mobile gallery

Open [Mobile](http://localhost:5180/mobile) for 33 interactive Web previews and 10 guided flows.
Use the [approval](http://localhost:5180/mobile?flow=review),
[task](http://localhost:5180/mobile?flow=track) and
[permission](http://localhost:5180/mobile?flow=settings) walkthroughs to inspect
state changes. Each phone uses isolated, transient sample data. No messages
are sent and no commands run. These are browser previews, with no native
iOS or Android runtime.

## Optional agent sprites

Choose a sprite in the gallery at `/sprites` and assign it to a role. Theme settings
let you edit all roles or switch back to icons. Preferences are local to the browser.
Install `agent-sprite-provider` from the registry and wrap your layout with the
copied `ProductAvatars` component to use the same assignments in your product.
See [AgentSpriteProvider](components/fastui/agent-sprite-provider.tsx) for name
overrides and per-role opt-outs. Existing AgentAvatar users need no extra assets.

## Run the gallery

```bash
cd web && pnpm install && pnpm dev
```

Open <http://localhost:5180>. Every component page has a live preview, parameters that rewrite the
example code, the component source, an install command, and a prompt to paste into a coding agent.

## Application integrations

Open [应用集成](http://localhost:5180/screens/integrations) under 业务页面. This demo stores only
sample app IDs in session storage. 重来 restores the initial set. It never authenticates against
a provider. [IntegrationsPage](components/blocks/integrations-page.tsx) takes app data and an
async change callback. A consumer supplies its own authorization flow, updates the connected
flags on success and rejects on failure. The [example](gallery/screens/integrations.tsx) uses
local [product marks and their notices](gallery/public/integration-logos/NOTICE.md) and
illustrative permissions. Webhook uses a generic mark. [Standalone preview](http://localhost:5180/screens/integrations?preview=1)
hides the documentation navigation. Logos are example assets only and are not shipped with the block.

## Design a theme

Toggle the theme designer on the [home grid](http://localhost:5180/) or Kit grid. Use
[/themes](http://localhost:5180/themes) for sample scenarios. Choose a preset
first. Adjust the main color, neutral palette, corners, size and light or dark mode. Edits are
saved in this browser when local storage is available and shared between tabs on the same origin.
Selecting a preset discards adjustments. Reset restores the base preset and keeps the appearance.

Copy CSS and load it after `fastui.css`. Use the root theme attribute in the exported comment.
The stylesheet covers both appearances. Apply `data-kit` once to the enclosing element of a
Kit example for proportional scaling of its fixed pixel sizes. FastUI uses design variables
directly. Status colors and semantic shapes such as round indicators retain their meaning.

## Use it in a product

Keep the gallery running, then run this in a project that already has shadcn set up:

```bash
pnpm dlx shadcn@latest add http://localhost:5180/r/decision-card.json
```

1. Import `styles/fastui.css` once in the root layout.
2. Choose a theme with `data-fu-theme` on `<html>`: `clean` (the standard style), `swiss` for neutral grids, `mist` for dense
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
| `components/kit` | 75 open-source affectUI items with their MIT license, including illustrations, motion and blocks |
| `components/blocks` | Whole pages built from them: inbox, workbench, tasks, devices, integrations, their frame, and a list-and-detail layout that takes a product's own cards |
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

## Local design handoff

The camera on the preview toolbar and the toolbar of a screen example generates a local
PNG with [html-to-image](https://github.com/bubkoo/html-to-image)
([MIT notice](gallery/public/licenses/html-to-image.txt)). Review it before sharing.
Copy the image and the separate design context into an AI conversation, or download
the PNG if clipboard access is unavailable. No account, upload service or MCP server
is required. Detached popovers and video are excluded. Font fallback, overflow and
in-progress animations can differ from a system screenshot.

Both [the upstream file list](../docs/AFFECTUI-SOURCES.md) and
[the design review](../docs/FASTUI-100.md) distinguish the free Kit from the separate
FastUI implementations. The language switch covers navigation, library summaries, preview
tools and handoff. Some documentation and interactive examples remain Chinese.

## Icon library and Liquid Glass

[Icons](http://localhost:5180/icons) provides grouped Lucide icons, search, stroke and size
comparison, JSX and SVG export. The SVG metadata includes the [Lucide and Feather notice](gallery/licenses/lucide.txt).
[Liquid Glass](http://localhost:5180/glass) is an opt-in Web interpretation of
[Duoasa's design spec](https://github.com/Duoasa/Liquid-Glass-Design-Spec)
([MIT notice](gallery/public/licenses/liquid-glass.txt)). It uses CSS surfaces and highlights,
with opaque fallbacks and motion preferences. The macOS compositor and native refraction
are outside this browser implementation. Import named components such as GlassButton, GlassPanel, GlassSwitch or GlassTabs from
`@/components/fastui/glass`. The module imports [its own CSS](styles/glass.css).
GlassBackdrop is optional. No document-level attribute, material or theme change is needed.

## Verify gallery artifacts

After `pnpm build`, run `node scripts/check-gallery.mjs` to check preview routes,
published source, example imports, the local dependency graph and license files.
Pass `--json` for the itemized report. `node scripts/check-examples.mjs` independently
typechecks each default and supplementary TSX example from the production Markdown
with the local compiler, without executing the sample code. [Overnight review](../docs/OVERNIGHT.md)
keeps browser observations separate from these build checks.

[Motion and illustration review](../docs/KIT-28.md) covers the 28 bilingual Kit examples.
Open [the collection](http://localhost:5180/kit?collection=motion) to see them together.
For an HTTPS production build, keep the same SITE_URL set when running
`node scripts/check-release.mjs` to validate canonical URLs, the sitemap and registry links.

## Sprite desktop

[AgentSprite](http://localhost:5180/components/agent-sprite) offers 100 inline SVG companions in [nine families](http://localhost:5180/sprites). Pick a shape, expression, size and accent dot before copying JSX or saving a static SVG. Load the generated FastUI stylesheet for the illustration colors and optional animation. The eyes and dot respect reduced motion.

[Desktop preview](http://localhost:5180/screens/desktop?preview=1) runs inside the browser. Choose a companion, place it on the canvas and move it by dragging or using arrow keys. Click it or press Enter to restore the window. The selection, favorites and wallpaper are local preferences. Messages and tasks are sample data. This browser preview is separate from the [native Mac companion](../examples/macos/SpriteDesk/README.md). The gallery can request a preview in the locally installed app using the fastuisprites scheme.
