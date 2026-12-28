import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { brandLooks, defaults, designCss, normalize, resolveLook, contrast, grayOptions, swatches, scales, corners } from '../gallery/theme-design'
import { buttonDimensions } from '../gallery/spec'
import { restoreLook, setLook, syncLook, themes } from '../gallery/look'
import { ThemePanel } from '../gallery/ui/theme-panel'
import tokens from '../../tokens/themes.json'

afterEach(() => {
  setLook(defaults)
  localStorage.removeItem('fastui-look')
})

it('preserves every unmodified preset and shape', () => {
  for (const { id } of themes) {
    for (const dark of [true, false]) {
      const { shape, colors } = resolveLook({ ...defaults, edge: 1, theme: id, dark })
      expect(shape).toEqual(tokens.themes[id].shape)
      expect(colors).toEqual(tokens.themes[id][dark ? 'dark' : 'light'])
    }
  }
})

it('keeps accent, hover and neutral text readable in light and dark modes', () => {
  for (const { id } of themes) {
    for (const dark of [false, true]) {
      for (const gray of grayOptions.keys()) {
        for (const accent of ['', '#ffffff', '#000000', '#757575', '#777777', '#ffec00', ...swatches.map(([, value]) => value)]) {
          const { colors: c, vars } = resolveLook({ ...defaults, theme: id, dark, accent, gray })
          const ratios = [contrast(c.primary, c['on-primary']), contrast(vars['primary-hover'], c['on-primary']), contrast(vars['primary-pressed'], c['on-primary']), contrast(c.soft, c['on-soft'])]
          const danger = tokens.tones[dark ? 'dark' : 'light'].danger
          for (const state of ['hover', 'pressed']) {
            ratios.push(contrast(c['on-soft'], vars[`soft-${state}`]), contrast(danger.fg, vars[`danger-${state}`]))
          }
          ratios.push(contrast(c.ink, c['nav-current']), contrast(c.ink, c['nav-hover']))
          for (const bg of [c.surface, c.bg, c.side, c.fill, c.nav]) {
            for (const fg of [c.ink, c['ink-2'], c['ink-3']]) ratios.push(contrast(fg, bg))
          }
          expect(Math.min(...ratios), JSON.stringify({ id, dark, gray, accent })).toBeGreaterThanOrEqual(4.5)
          expect(contrast(vars.focus, c.surface)).toBeGreaterThanOrEqual(3)
        }
      }
    }
  }
})

it('updates root variables without a reload, restores edits and resets them when selecting a preset', () => {
  render(<ThemePanel />)
  const style = document.documentElement.style
  for (const name of ['紫藤', '岩蓝', '直角', '110%', '深色']) fireEvent.click(screen.getByRole('button', { name }))
  expect(style.getPropertyValue('--fu-primary')).toBe('#7450cf')
  expect(style.getPropertyValue('--fu-r-card')).toBe('0px')
  expect(style.getPropertyValue('--fu-h')).toBe('35px')
  expect(style.getPropertyValue('--fu-scale')).toBe('1.1')
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  fireEvent.change(screen.getByLabelText('主色 HEX'), { target: { value: '00bb66' } })
  expect(style.getPropertyValue('--fu-primary')).toBe('#00bb66')
  const saved = localStorage.getItem('fastui-look')!
  fireEvent.click(screen.getByRole('button', { name: '重置' }))
  expect(style.getPropertyValue('--fu-r-card')).toBe('8px')
  localStorage.setItem('fastui-look', saved)
  syncLook(new StorageEvent('storage', { key: 'fastui-look' }))
  expect(style.getPropertyValue('--fu-primary')).toBe('#00bb66')
  setLook({ theme: 'mist' })
  expect(style.getPropertyValue('--fu-primary')).toBe(tokens.themes.mist.dark.primary)
  expect(style.getPropertyValue('--fu-scale')).toBe('1')
})

it('rejects invalid stored values and exports the same variables used for both modes', () => {
  expect(normalize({ theme: 'constructor' as never, accent: 'red; }', scale: -1, gray: 99, radius: 32 })).toEqual(defaults)
  localStorage.setItem('fastui-look', '{')
  restoreLook()
  const look = { ...defaults, accent: '#fa8844', radius: 4, scale: 105, gray: 3 }
  const css = designCss(look)
  for (const dark of [false, true]) {
    const { vars } = resolveLook({ ...look, dark })
    for (const [k, v] of Object.entries(vars)) expect(css).toContain(`--fu-${k}: ${v};`)
  }
})

it('rounds web layout lengths exactly once at each density and preserves button offsets', () => {
  for (const { id } of themes) {
    for (const scale of scales) {
      for (const radius of corners.keys()) {
        const { shape, vars } = resolveLook({ ...defaults, theme: id, scale, radius })
        for (const [key, value] of Object.entries(shape)) {
          if (key === 'r-avatar') continue
          expect(Number.isInteger(value)).toBe(true)
          expect(vars[key]).toBe(value + 'px')
        }
        const md = buttonDimensions(shape, false)
        const sm = buttonDimensions(shape, true)
        expect(md.height).toBe(Math.round(tokens.themes[id].shape.h * scale / 100))
        expect(md.height - sm.height).toBe(4)
        expect(md.padding - sm.padding).toBe(2)
        expect(sm.font).toBeGreaterThanOrEqual(12)
      }
    }
  }
})

it('preserves the base preset and surface finish independently, including after reload', () => {
  setLook({ theme: 'swiss', material: 1 })
  const surface = () => document.documentElement.style.getPropertyValue('--fu-layer-bg')
  const tinted = surface()
  expect(tinted).not.toBe(tokens.themes.swiss.light.surface)
  restoreLook()
  expect(document.documentElement.dataset.fuTheme).toBe('swiss')
  expect(surface()).toBe(tinted)
  setLook({ theme: 'mist' })
  expect(surface()).toBe(resolveLook({ ...defaults, theme: 'mist', material: 1 }).vars['layer-bg'])
  render(<ThemePanel />)
  fireEvent.click(screen.getByRole('button', { name: '重置' }))
  expect(surface()).toBe(resolveLook(defaults).vars['layer-bg'])
})

it('applies each brand style as a valid, readable look', () => {
  render(<ThemePanel />)
  for (const { name, look } of brandLooks) {
    expect(normalize(look)).toEqual({ ...look, material: defaults.material })
    fireEvent.click(screen.getByRole('button', { name }))
    expect(screen.getByRole('button', { name }).getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.style.getPropertyValue('--fu-primary')).toBe(look.accent)
    expect(document.documentElement.classList.contains('dark')).toBe(look.dark)
    const { colors: c } = resolveLook({ ...look, material: 0 })
    expect(contrast(c.primary, c['on-primary'])).toBeGreaterThanOrEqual(4.5)
    for (const text of ['ink', 'ink-2', 'ink-3'] as const) {
      for (const ground of ['bg', 'side', 'surface', 'fill', 'nav'] as const) expect(contrast(c[text], c[ground]), `${name} ${text} on ${ground}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})

it('gives a brand its own surfaces, corners and depth, and clears them with the brand', () => {
  const style = document.documentElement.style
  const [linear, stripe] = brandLooks
  setLook(stripe.look)
  expect(style.getPropertyValue('--fu-bg')).toBe(stripe.tone.bg)
  expect(style.getPropertyValue('--fu-r-card')).toBe('12px')
  expect(style.getPropertyValue('--fu-shade')).toBe(stripe.tone.shade)
  expect(style.getPropertyValue('--fu-sans')).toContain('sohne-var')
  expect(designCss({ ...stripe.look, material: 0 })).toContain(`--fu-shadow-card: ${stripe.vars!['shadow-card']}`)
  // The other mode keeps the theme's surfaces but the brand's corners.
  setLook({ dark: true })
  expect(style.getPropertyValue('--fu-bg')).toBe(tokens.themes.clean.dark.bg)
  expect(style.getPropertyValue('--fu-shade')).toBe('')
  expect(style.getPropertyValue('--fu-r-card')).toBe('12px')
  setLook(linear.look)
  expect(style.getPropertyValue('--fu-surface')).toBe(linear.tone.surface)
  expect(style.getPropertyValue('--fu-sans')).toBe('')
  setLook({ theme: 'clean' })
  expect(style.getPropertyValue('--fu-shadow-card')).toBe('')
  expect(style.getPropertyValue('--fu-surface')).toBe(tokens.themes.clean.dark.surface)
})

it('starts with Swiss mist, respects saved choices and resets to the recommended combination', () => {
  localStorage.removeItem('fastui-look')
  restoreLook()
  const root = document.documentElement
  expect(root.dataset.fuTheme).toBe('swiss')
  expect(root.style.getPropertyValue('--fu-layer-bg')).toBe('#f6f6f6')
  expect(root.style.getPropertyValue('--fu-r-button')).toBe('5px')
  expect(root.style.getPropertyValue('--fu-edge')).toBe('#e9e9e9')
  localStorage.setItem('fastui-look', JSON.stringify({theme:'clean', material:0, edge:1, accent:'#008866'}))
  restoreLook()
  expect(root.dataset.fuTheme).toBe('clean')
  expect(root.style.getPropertyValue('--fu-primary')).toBe('#008866')
  expect(root.style.getPropertyValue('--fu-layer-bg')).toBe('#ffffff')
  render(<ThemePanel />)
  fireEvent.click(screen.getByRole('button', { name: '重置' }))
  expect(root.dataset.fuTheme).toBe('swiss')
  for (const name of ['柔雾','轻薄','轻投影','标准']) {
    expect(screen.getByRole('button', { name }).getAttribute('aria-pressed')).toBe('true')
  }
})
