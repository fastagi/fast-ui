import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { buttonDimensions, icons, lines, motion, spacing, touch } from '../gallery/spec'

import tokens from '../../tokens/themes.json'

const files = ['fastui', 'blocks'].flatMap((dir) => readdirSync(`components/${dir}`).map((file) => `components/${dir}/${file}`))
const steps = spacing.map((s) => String(s.step))

/** What a class may not say, and what to write instead. */
const banned: [RegExp, string][] = [
  [/\b(?:border|outline|ring|shadow|left|right|top|bottom|divide|w|h|size)(?:-[a-z]+)?-\[[^\]\s]*?\d+\.\d+px/g, 'whole CSS pixels for lines and fixed dimensions'],
  [/\bstrokeWidth=\{(?!1\.75\}|2\.5\})[\d.]+\}|\bstroke-\[(?!1\.75\]|2\.5\])[\d.]+\]/g, 'the default icon stroke or a 2.5 status mark'],
  [/\brounded(?:-(?:[trbl]{1,2}))?(?:-(?:xs|sm|md|lg|[2-4]?xl|\[[\d.]+(?:px|rem)\])(?![\w-])|(?=['"` ]))/g, 'a --fu-r-* corner'],
  [/\btext-(?:xs|sm|lg|[2-9]?xl|\[[\d.]+(?:px|rem)\])(?![\w-])/g, 'a --fu-text* size'],
  [/\bfont-(?:semibold|bold|extrabold|black)\b/g, 'font-medium'],
  [/\bleading-(?!(?:5|6|7|8|none|\[18px\]|\[22px\])(?![\w.]))[\w[]+/g, 'a line height from the spec'],
  [/\bduration-(?:\d+|\[[\d.]+m?s\])/g, '--fu-fast, --fu-base or --fu-slow'],
  [/\b(?:gap|gap-[xy]|space-[xy]|[pm][xytrbl]?)-\[[\d.]+px\]/g, 'a spacing step'],
  [/#[\da-f]{6}\b|\brgba?\(|\b(?:bg|text|border|ring|fill|stroke)-(?:white|black|(?:gray|zinc|neutral|slate|stone|red|green|blue|amber|yellow|orange)-\d+)\b/gi, 'a --fu-* color'],
]

test.each(files)('%s follows the design spec', (file) => {
  const source = readFileSync(file, 'utf8')
  const found = banned.flatMap(([pattern, instead]) => [...source.matchAll(pattern)].map((m) => `${m[0]} → use ${instead}`))
  for (const [cls, step] of source.matchAll(/(?<![\w-])(?:gap|gap-[xy]|p[xytrbl]?)-(\d+(?:\.\d+)?)(?![\w.])/g))
    if (step !== '0' && !steps.includes(step)) found.push(`${cls} → use a spacing step`)
  expect(found).toEqual([])
})

test('the spec shows the motion times the components use', () => {
  const css = readFileSync('styles/base.css', 'utf8')
  for (const { variable, ms } of motion) expect(css).toContain(`${variable}: ${ms}ms;`)
  for (const { size, step } of icons) expect(size).toBe(step * 4)
})

test('the published web geometry matches the ruler, including inset control borders', () => {
  const css = readFileSync('styles/base.css', 'utf8')
  const md = buttonDimensions(tokens.themes.clean.shape, false)
  const sm = buttonDimensions(tokens.themes.clean.shape, true)
  const dimensions = {
    'stroke': lines[0].width, 'ring': lines[3].width, 'ring-gap': 2, 'touch': touch,
    'button-gap': md.gap, 'icon-sm': sm.icon, 'icon-md': md.icon,
  }
  for (const [key, px] of Object.entries(dimensions)) expect(css).toContain(`--fu-${key}: ${px}px;`)
  const rules = css.match(/--fu-(?:shadow(?:-hover)?|field(?:-hover|-error)?): [^;]+;/g) ?? []
  expect(rules.length).toBeGreaterThan(0)
  for (const line of rules) {
    if (line.includes('var(--fu-field-error)')) continue
    expect(line).toContain('inset 0 0 0 var(--fu-stroke)')
  }
})
