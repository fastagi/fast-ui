# Page Structure

Status: rules for the gallery in `web/gallery`. The component page already follows them; the
known gaps are listed at the end. The site is only checked locally, in Chromium.

Every page of the same kind has the same parts in the same order, so a reader learns the layout
once and an author never has to decide it again. A new page fills in a slot; it does not add one.

## Gallery navigation

Show the two libraries in the header, with named theme choices and a light/dark switch.
The side navigation groups the active library by task. Each group can be collapsed,
and the current page is brought into view when navigating directly to a component. Its search covers both libraries.
At smaller widths the menu holds the same links. The language switch sits next to the brand on desktop and inside the mobile menu. The design reference groups related
states, geometry, and foundations in its table of contents. Current section and page are
separate. The blue FastUI mark stays the same when example colors change.
The theme designer at `/themes` shows live scenarios next to a sticky inspector.
On the home and Kit grids, the header toggles a sticky right-hand inspector. It reserves
its own column on desktop and opens as a bottom sheet on narrow screens. Other pages
keep the quick inspector. The home grid includes both libraries with in-place search and
category filters. In the unfiltered grid a heading introduces each workflow or component family.
A focused search removes headings to keep matches adjacent. Switching libraries preserves the query.
Changes apply to the root, including overlays. Preset comparison samples stay isolated.
The current CSS and the original presets follow the live examples.

## Rules for every page

1. **Heading block.** The breadcrumb in the gallery header, the title, the code name next to it, then one sentence.
   No second paragraph, no badges, no notice above the fold.
2. **The thing itself comes next.** Preview, grid, or first step follows the heading block
   directly. Only the action row may sit between them.
3. **One main button per page.** It is the copy button. Everything else in the action row is quiet.
4. **Every piece of code can be copied.** A code box always has a file name on the left and a copy
   button on the right. There is no code on the site without one.
5. **Copied code runs as pasted.** It includes its imports and matches what the preview shows.
6. **Previews are the real component** with local sample data, fully interactive. No screenshots.
7. **Empty sections are left out.** No heading without content, no "coming soon".
8. **Fixed order.** Sections appear in the order given below. A page never reorders them.
9. **Adding a part means changing this document first.** Prefer removing to adding.

## Page kinds

| Kind | Address | Answers |
| --- | --- | --- |
| Library | `/`, `/kit` | What is there? |
| Component | `/components/<slug>` | What is it, how do I use it, how do I get it? |
| Kit component | `/kit/<slug>` | Same, for the third-party components |
| Page block | `/screens/<slug>` | What does a whole screen look like? |
| Themed components | `/glass` | Which Liquid Glass control can I use in my own product? |
| Icons | `/icons` | Which glyph describes a role, action or state, and how does it look at the intended size? |
| Guide | `/start` | What do I do, step by step? |
| Reference | `/themes`, `/spec` | What are the values? |

## Component page

This is the main page kind. Parts marked optional are left out when the doc has nothing for them.

| # | Part | Content | Required |
| --- | --- | --- | --- |
| 1 | Heading | Title, code name and summary, with AI and copy actions aligned beside them | yes |
| 2 | Action row | Left: `预览 / 用法代码 / 组件源码`. Right: viewport, grid, local snapshot and replay controls | yes |
| 3 | Stage | The preview, or the code for the chosen tab. Parameters panel on the right | yes |
| 4 | 安装 | Command for the component and the examples’ direct imports, with package manager tabs. Manual install resolves the same file set | yes |
| 5 | 什么时候用 / 什么时候不用 | Two short lists side by side | yes |
| 6 | 更多用法 | Each example: title, optional note, preview on the left, code on the right | optional |
| 7 | 参数表 | One table per exported component: name, type, default, description | yes |
| 8 | 键盘操作 | Key and what it does | optional |
| 9 | 给 AI 的规则 | Literal rules for a coding agent | yes |
| 10 | Previous / next | Neighbours in catalog order | yes |

Each part maps to one field of `ComponentDoc` in `web/gallery/doc.ts`. A doc cannot add a part of
its own.

### Stage

- Both libraries use one frame with tabs, viewport controls and replay in a single toolbar. The preview supports available width, a 360px width limit and a dot grid.
- The snapshot action shows a local preview before copying a PNG or its accompanying
  design context. The stage excludes the gallery, code, controls and detached overlays.
  Page blocks expose the same action in the screen toolbar for the app frame only.
  The readout shows the actual container width. These settings affect only the canvas.

- The code below the canvas and parameter panel shows the same example as the usage tab.
- The three tabs share one frame. Switching tabs keeps the preview's state.
- The parameters panel shows only when the doc has controls, and not on the source tab.
- Every control changes both the preview and the copied code. A control that changes only one of
  them is not allowed.
- Presentation-only changes keep the current input, selection, progress and keyboard context.
  A field that sets a new initial value can restart its example. Reset restores both the
  initial parameter values and the original sample state.
- `重播` restarts the preview and returns to the preview tab.
- On narrow screens the parameters panel drops below the stage. Nothing scrolls sideways.

### What each copy button copies

| Button | Copies |
| --- | --- |
| Main copy, on preview or usage tab | The usage example for the current parameter values |
| Main copy, on source tab | The component's source file |
| Copy on a code box | Exactly the text in that box |
| Copy on an install command | The command for the chosen package manager |
| Copy on a manual install file row | That file's full source |
| `给 AI` | The page as Markdown: summary, install, example, parameters, rules |
| Round button on a library card | Agent card: install comment and default example. Kit card: usage example |

A copy button shows `已复制` for a moment, or `复制失败`. It never opens a dialog.

## Kit component page

Same order as the component page, with fewer parts, because the files are third-party and have no
written doc: heading, action row (`预览 / 用法代码 / 组件源码`), stage, 安装, license note,
previous / next. No parameters panel. Copy and AI actions sit next to the heading. The main copy action copies the usage example unless
the source tab is selected. The round library shortcut copies the working example.

## Library page

Heading block, optional filter row, then a grid of cards. Each card: live preview on top, title
with code name, a summary of at most two lines, and one round copy button. The whole card opens
the component page. Cards have no tags, counts, or dates.
In the catalogue, each preview and caption share a thin outer edge. A focusable copy control stays in the caption.
Each Kit card can use a smaller composition of the actual component to stay readable.
The full set of interactive variants remains on the detail page. Both libraries have category filters.
Animated examples play on hover and keyboard focus, respecting reduced motion.

## Page block

The screen fills the content area with no heading and no surrounding sections, so it reads as a
real product screen. The frame links to every example, including `/screens/integrations`.
Use the preview toggle or `?preview=1` to hide the gallery chrome while keeping the
business navigation and demo controls. The preview flag carries over between business pages.
A task or decision link keeps its selected demo ID through preview changes. Creating a task
opens a blank conversation. User-entered content stays in the in-memory demo and out of the URL.
Desktop screen previews use an inset content area and an optional compact navigation rail.
The mobile bottom navigation keeps its text labels. The rail preference belongs to the example
gallery and should not be stored by the reusable frame.
Inside the integration directory, search and category controls remain available during
loading, empty and filtered states. A check on a solid neutral tile marks an existing
connection in the Swiss theme. A plus on a light tile starts a connection. Only the demo
supplies apps and simulates connections.

## Liquid Glass components

Only the component samples opt into Liquid Glass. Navigation, documentation, controls around
each example, and the rest of the site retain their current appearance. The backdrop picker
changes only these samples. A plain surface checks standalone use. A solid surface simulates
the opaque fallback. The same choices are available on every component detail page. Each named item links to its own interactive page with an example,
component source, install command and screenshot action. The component family ships a scoped
stylesheet and license. No global material or root theme change is needed.

## Icon library

The permanent navigation and design reference both link to the icon library. Search matches
Chinese labels, aliases and Lucide names. A categorized grid sits beside an inspector.
The inspector shows the selected icon in context, its size and stroke, and copy or SVG
download actions. A compact inspector remains reachable above the grid on small screens.
Keep role icons, navigation and status dots distinct. A photo and explicit initials take
precedence over inferred role icons.

## Guide and reference pages

- Guide: heading block, then the steps in the order you do them. Each step is a title, one sentence, and one
  code box or command.
- Reference: heading block with one sentence, then the values. The design spec starts with
  button states and scenarios, then inputs, dropdowns, switches, checkboxes and sidebar navigation.
  Each group pairs selectable states and color values with a live example. The camera exports only the selected state. A reference section
  for the brand, materials and number changes follows geometry and line weights. Color pairs
  and status examples follow. The state comparison uses the same CSS as the controls.
  Its samples are inert. The scenarios below them are interactive and use local state. A pair copies
  both CSS declarations so the colors stay together when the appearance changes.

## Sizes

These belong to the site's own layout, not to the components.

| Item | Value |
| --- | --- |
| Page title | 20px, medium. Library and component headings use 28px |
| Section title | 15px, medium, 48px above |
| Page text | 13px on 20px lines |
| Stage | 14px corners, at least 256px tall |
| Example preview | 14px corners, at least 200px tall |
| Code box | 14px corners, 12px mono text, file name row on top |
| Gap between stage and panel | 12px |

## Adding a component page

1. Write `web/gallery/docs/<slug>.tsx` with `defineDoc`. Fill every required field.
2. Give it either `thumb` or an entry in `web/gallery/live.tsx`, never both.
3. Add it to `web/gallery/catalog.ts`.
4. Open the page and check: preview first, each control changes the copied code, copied code
   pastes and runs, nothing scrolls sideways at 375px.

## Known gaps

- Rules 1 to 8 are checked by reading, not by a test.
