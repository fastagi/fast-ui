# Page Structure

Status: rules for the gallery in `web/gallery`. The component page already follows them; the
known gaps are listed at the end. The site is only checked locally, in Chromium.

Every page of the same kind has the same parts in the same order, so a reader learns the layout
once and an author never has to decide it again. A new page fills in a slot; it does not add one.

## Rules for every page

1. **Heading block.** A small crumb line, the title, the code name next to it, then one sentence.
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
| Guide | `/start` | What do I do, step by step? |
| Reference | `/themes`, `/spec` | What are the values? |

## Component page

This is the main page kind. Parts marked optional are left out when the doc has nothing for them.

| # | Part | Content | Required |
| --- | --- | --- | --- |
| 1 | Heading | Module name, title, code name, `summary` (one sentence) | yes |
| 2 | Action row | Left: `预览 / 用法代码 / 组件源码`. Right: `重播`, `给 AI`, copy | yes |
| 3 | Stage | The preview, or the code for the chosen tab. Parameters panel on the right | yes |
| 4 | 安装 | Command with package manager tabs. Manual install behind one toggle | yes |
| 5 | 什么时候用 / 什么时候不用 | Two short lists side by side | yes |
| 6 | 更多用法 | Each example: title, optional note, preview on the left, code on the right | optional |
| 7 | 参数表 | One table per exported component: name, type, default, description | yes |
| 8 | 键盘操作 | Key and what it does | optional |
| 9 | 给 AI 的规则 | Literal rules for a coding agent | yes |
| 10 | Previous / next | Neighbours in catalog order | yes |

Each part maps to one field of `ComponentDoc` in `web/gallery/doc.ts`. A doc cannot add a part of
its own.

### Stage

- The three tabs share one frame. Switching tabs keeps the preview's state.
- The parameters panel shows only when the doc has controls, and not on the source tab.
- Every control changes both the preview and the copied code. A control that changes only one of
  them is not allowed.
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
| Round button on a library card | `/`: the install command as a comment, then the default example. `/kit`: the source file |

A copy button shows `已复制` for a moment, or `复制失败`. It never opens a dialog.

## Kit component page

Same order as the component page, with fewer parts, because the files are third-party and have no
written doc: heading, action row (`预览 / 用法代码 / 组件源码`), stage, 安装, license note,
previous / next. No parameters panel.

## Library page

Heading block, optional filter row, then a grid of cards. Each card: live preview on top, title
with code name, a summary of at most two lines, and one round copy button. The whole card opens
the component page. Cards have no tags, counts, or dates.

## Page block

The screen fills the content area with no heading and no surrounding sections, so it reads as a
real product screen. Its title lives in the side navigation only.

## Guide and reference pages

- Guide: heading block, then the steps in the order you do them. Each step is a title, one sentence, and one
  code box or command.
- Reference: heading block with one sentence, then the values.

## Sizes

These belong to the site's own layout, not to the components.

| Item | Value |
| --- | --- |
| Page title | 20px, medium |
| Section title | 15px, medium, 48px above |
| Page text | 13px on 20px lines |
| Stage | 14px corners, at least 420px tall |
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
