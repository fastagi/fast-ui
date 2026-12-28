import { test, expect } from 'vitest'
import { formats, palette, groups, ramps, label } from '../gallery/foundations'
import { brandLooks, defaults, resolveLook, normalize, contrast, designCss } from '../gallery/theme-design'
import { themes } from '../gallery/look'

test('color scales and Inspector return valid values across all presets and brands', () => {
  for (const style of [
    ...themes.map(({ id }) => ({ ...defaults, theme: id })),
    ...brandLooks.map((b) => ({ ...defaults, ...b.look })),
  ]) {
    for (const dark of [true, false]) {
      const look = { ...style, dark }
      const colors = palette(look)
      const keys = groups.flatMap((g) => g[2].split(' '))
      expect(Object.keys(colors)).toEqual(keys)
      for (const key of keys) {
        expect(colors[key]).toMatch(/^#[a-f0-9]{6}$/i)
        expect(label(key, false)).not.toContain('undefined')
      }
      expect(contrast(colors['nav-icon'], colors['nav-current'])).toBeGreaterThanOrEqual(3)
      expect(contrast(colors['control-active'], colors.surface)).toBeGreaterThanOrEqual(3)
      for (const row of ramps(look)) expect(row).toHaveLength(12)
    }
  }
})
test('formats do not confuse achromatic colors or the red hue boundary', () => {
  expect(formats('#ff0000')).toEqual({
    HEX: '#FF0000',
    RGB: 'rgb(255 0 0)',
    HSL: 'hsl(0 100% 50%)',
    OKLCH: 'oklch(62.80% 0.2577 29.2)',
  })
  expect(formats('#ffffff').OKLCH).toBe('oklch(100.00% 0.0000 0.0)')
  expect(formats('#000000').HSL).toBe('hsl(0 0% 0%)')
})
test('border and elevation controls are independent, safe to restore and present in CSS export', () => {
  expect(normalize({ edge: -1, depth: NaN })).toEqual(defaults)
  for (const dark of [true, false]) {
    const looks = [0, 1, 2].map((edge) => ({ ...defaults, edge, dark }))
    const strengths = looks.map((look) => {
      const { vars } = resolveLook(look)
      return contrast(vars.edge, vars.surface)
    })
    expect(strengths[0]).toBeLessThan(strengths[1])
    expect(strengths[1]).toBeLessThan(strengths[2])
    for (const depth of [0, 2]) {
      const look = { ...defaults, depth, dark }
      const { vars } = resolveLook(look)
      expect(vars.edge).toBe(resolveLook({ ...defaults, dark }).vars.edge)
      expect(designCss(look)).toContain('--fu-shadow-pop: ' + vars['shadow-pop'])
      expect(vars['shadow-pop'].includes('rgb(')).toBe(depth === 2)
    }
  }
})
