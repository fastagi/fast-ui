import tokens from '../../tokens/themes.json'

type Theme = keyof typeof tokens.themes
export const grayOptions = [
  ['默认', '#81818b'], ['中性', '#828282'], ['岩蓝', '#64748b'], ['苔灰', '#69796e'],
  ['雾紫', '#80738e'], ['暖灰', '#8a7869'],
] as const
export const swatches = [
  ['柔蓝', tokens.themes.clean.light.primary], ['靛蓝', '#4546ca'], ['紫藤', '#7450cf'], ['兰紫', '#9843ba'],
  ['玫红', '#c03686'], ['蔷薇', '#d23762'], ['朱红', '#cb3e3a'], ['陶土', '#9e4229'],
  ['橙', '#e16c22'], ['琥珀', '#e19a16'], ['柠檬', '#eac333'], ['青柠', '#91ab28'],
  ['叶绿', '#388948'], ['翡翠', '#078463'], ['青碧', '#028486'], ['湖蓝', '#0684b9'],
  ['松绿', '#2f5f50'], ['梅紫', '#5d4c78'],
] as const
export const corners = ['直角', '小', '标准', '大', '全圆'] as const
export const scales = [90, 95, 100, 105, 110] as const
export const materials = ['实底', '柔雾', '玻璃'] as const
export type Look = { edge: number; depth: number; material: number; theme: Theme; dark: boolean; accent: string; gray: number; radius: number; scale: number; brand: string }
export const defaults: Look = { edge: 0, depth: 1, material: 1, theme: 'swiss', dark: false, accent: '', gray: 0, radius: 2, scale: 100, brand: '' }

type Brand = {
  name: string
  look: Omit<Look, 'material'>
  /** Values for the brand's own mode. Color names replace theme colors; other names become extra variables. */
  tone: Record<string, string>
  /** Exact corner sizes in px. */
  shape: Record<'r-tag' | 'r-button' | 'r-control' | 'r-card' | 'r-panel', number>
  /** Extra variables for both modes: depth and type. */
  vars?: Record<string, string>
}
const cjk = "'PingFang SC', 'Noto Sans SC Variable', 'Noto Sans SC', sans-serif"
const hairline = '0 0 0 var(--fu-stroke) var(--fu-line)'
const brand = (name: string, theme: Theme, dark: boolean, accent: string, scale = 100) => ({ name, look: { edge: 1, depth: 1, theme, dark, accent, gray: 0, radius: 2, scale, brand: name } })
const radii = (tag: number, button: number, control: number, card: number, panel: number) => ({ 'r-tag': tag, 'r-button': button, 'r-control': control, 'r-card': card, 'r-panel': panel })

/**
 * Starting points drawn from public brand styles: surfaces, text, lines, corners, depth and type on top of a FastUI theme.
 * Values follow the public notes in VoltAgent/awesome-design-md (MIT) where they exist. Not official themes.
 */
export const brandLooks: readonly Brand[] = [
  { ...brand('Linear', 'clean', true, '#5e6ad2'), shape: radii(4, 6, 6, 8, 12),
    tone: { bg: '#010102', side: '#0f1011', surface: '#0f1011', fill: '#18191a', line: '#23252a', ink: '#f7f8f8', 'ink-2': '#d0d6e0', 'ink-3': '#8a8f98' },
    vars: { 'shadow-card': hairline, 'shadow-card-hover': '0 0 0 var(--fu-stroke) var(--fu-edge-hover)' } },
  { ...brand('Stripe', 'clean', false, '#533afd'), shape: radii(4, 6, 6, 12, 16),
    tone: { bg: '#f6f9fc', side: '#f6f9fc', surface: '#ffffff', fill: '#edf1f6', line: '#e3e8ee', ink: '#0d253d', 'ink-2': '#273951', 'ink-3': '#64748d', shade: 'rgb(0 55 112 / 0.08)' },
    vars: { sans: `'sohne-var', 'SF Pro Display', system-ui, -apple-system, ${cjk}`, 'shadow-card': `${hairline}, 0 1px 3px var(--fu-shade)`,
      'shadow-pop': `${hairline}, 0 2px 6px color-mix(in srgb, var(--fu-shade) 50%, transparent), 0 8px 24px var(--fu-shade)` } },
  { ...brand('Vercel', 'swiss', false, '#171717'), shape: radii(4, 6, 6, 8, 12),
    tone: { bg: '#fafafa', side: '#fafafa', surface: '#ffffff', fill: '#f2f2f2', line: '#ebebeb', ink: '#171717', 'ink-2': '#4d4d4d', 'ink-3': '#888888' },
    vars: { sans: `Geist, Inter, system-ui, -apple-system, ${cjk}`, 'shadow-card': hairline, 'shadow-card-hover': '0 0 0 var(--fu-stroke) var(--fu-edge-hover)' } },
  { ...brand('GitHub', 'clean', false, '#08872b'), shape: radii(4, 6, 6, 8, 12),
    tone: { bg: '#ffffff', side: '#f2f5f3', surface: '#ffffff', fill: '#f0f0f0', line: '#d2d9d4', ink: '#1f2328', 'ink-2': '#58635b', 'ink-3': '#69746c' },
    vars: { sans: `'Mona Sans', -apple-system, 'Segoe UI', 'Noto Sans', Helvetica, Arial, ${cjk}`, 'shadow-card': hairline } },
  { ...brand('Notion', 'clean', false, '#5645d4'), shape: radii(4, 8, 8, 12, 16),
    tone: { bg: '#ffffff', side: '#f6f5f4', surface: '#ffffff', fill: '#f0eeec', line: '#e5e3df', ink: '#1a1a1a', 'ink-2': '#5d5b54', 'ink-3': '#787671', shade: 'rgb(15 15 15 / 0.06)' },
    vars: { 'shadow-card': hairline, 'shadow-pop': `${hairline}, 0 24px 48px -8px rgb(15 15 15 / 0.2)` } },
  { ...brand('Supabase', 'clean', true, '#3ecf8e'), shape: radii(4, 6, 6, 8, 12),
    tone: { bg: '#171717', side: '#1c1c1c', surface: '#202020', fill: '#2a2a2a', line: '#2e2e2e', ink: '#fafafa', 'ink-2': '#b4b4b4', 'ink-3': '#9a9a9a' },
    vars: { sans: `Circular, 'Helvetica Neue', Helvetica, Arial, ${cjk}`, 'shadow-card': hairline } },
  { ...brand('Apple', 'clean', false, '#0066cc'), shape: radii(999, 999, 11, 18, 22),
    tone: { bg: '#f5f5f7', side: '#fafafc', surface: '#ffffff', fill: '#e8e8ed', line: '#e0e0e0', ink: '#1d1d1f', 'ink-2': '#333333', 'ink-3': '#7a7a7a' },
    vars: { sans: `-apple-system, 'SF Pro Text', system-ui, ${cjk}`, 'shadow-card': hairline, 'shadow-card-hover': '0 0 0 var(--fu-stroke) var(--fu-edge-hover)' } },
  { ...brand('Airbnb', 'clean', false, '#ff385c', 105), shape: radii(999, 8, 8, 14, 20),
    tone: { bg: '#ffffff', side: '#f7f7f7', surface: '#ffffff', fill: '#f2f2f2', line: '#dddddd', ink: '#222222', 'ink-2': '#3f3f3f', 'ink-3': '#6a6a6a' },
    vars: { sans: `'Airbnb Cereal VF', Circular, -apple-system, system-ui, Roboto, 'Helvetica Neue', ${cjk}`, 'shadow-card': hairline,
      'shadow-card-hover': '0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.1)',
      'shadow-pop': '0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.1)' } },
  { ...brand('Spotify', 'clean', true, '#1ed760'), shape: radii(999, 999, 8, 8, 8),
    tone: { bg: '#121212', side: '#121212', surface: '#181818', fill: '#252525', line: '#292929', ink: '#ffffff', 'ink-2': '#cbcbcb', 'ink-3': '#b3b3b3' },
    vars: { sans: `CircularSp, Circular, 'Helvetica Neue', Helvetica, Arial, ${cjk}`, 'shadow-card': '0 0 0 var(--fu-stroke) transparent',
      'shadow-card-hover': '0 8px 8px rgb(0 0 0 / 0.3)', 'shadow-pop': '0 8px 24px rgb(0 0 0 / 0.5)' } },
  { ...brand('Claude', 'sand', false, '#cc785c'), shape: radii(6, 8, 8, 12, 16),
    tone: { bg: '#faf9f5', side: '#f5f0e8', surface: '#ffffff', fill: '#efe9de', line: '#e6dfd8', ink: '#141413', 'ink-2': '#3d3d3a', 'ink-3': '#6c6a64', shade: 'rgb(20 20 19 / 0.08)' },
    vars: { 'shadow-card': hairline, 'shadow-card-hover': `${hairline}, 0 1px 3px var(--fu-shade)` } },
]

export function normalize(input: Partial<Look>): Look {
  return {
    edge: input?.edge === 1 || input?.edge === 2 ? input.edge : defaults.edge,
    depth: input?.depth === 0 || input?.depth === 2 ? input.depth : 1,
    theme: typeof input?.theme === 'string' && Object.hasOwn(tokens.themes, input.theme) ? input.theme : defaults.theme,
    material: input?.material === 3 ? 1 : Number.isInteger(input?.material) && materials[input.material!] ? input.material! : defaults.material,
    dark: input?.dark === true,
    accent: typeof input?.accent === 'string' && /^#[0-9a-f]{6}$/i.test(input.accent) ? input.accent.toLowerCase() : '',
    gray: Number.isInteger(input?.gray) && grayOptions[input.gray!] ? input.gray! : 0,
    radius: Number.isInteger(input?.radius) && corners[input.radius!] ? input.radius! : 2,
    scale: scales.find((s) => s === input?.scale) ?? 100,
    brand: brandLooks.some((b) => b.name === input?.brand) ? input.brand! : '',
  }
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb: number[]) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
export function mix(a: string, b: string, amount: number) {
  const end = channels(b)
  return toHex(channels(a).map((v, i) => v * (1 - amount) + end[i] * amount))
}
function light(hex: string) {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05
}
export function contrast(a: string, b: string) {
  const ratio = light(a) / light(b)
  return Math.max(ratio, 1 / ratio)
}

// Keep the chosen solid color intact. Adjust only its text and related tones.
function readable(color: string, ground: string, toward: string, minimum = 4.5) {
  for (let i = 0; i <= 20; i++) {
    const candidate = mix(color, toward, i / 20)
    if (contrast(candidate, ground) >= minimum) return candidate
  }
  return toward
}

export function resolveLook(look: Look) {
  const base = tokens.themes[look.theme]
  const mode = look.dark ? 'dark' : 'light'
  const colors = { ...base[mode] }
  const shape = { ...base.shape }
  const ink = look.dark ? '#ffffff' : '#000000'
  const brand = brandLooks.find((b) => b.name === look.brand)
  const extra: Record<string, string> = { ...brand?.vars }
  const text = () => {
    for (const key of ['ink', 'ink-2', 'ink-3'] as const) {
      for (const bg of ['bg', 'side', 'surface', 'fill', 'nav'] as const) colors[key] = readable(colors[key], colors[bg], ink)
    }
  }
  if (brand) Object.assign(shape, brand.shape)
  // The brand's surfaces belong to its own mode. The other mode keeps the theme's.
  if (brand && brand.look.dark === look.dark) {
    for (const [key, value] of Object.entries(brand.tone)) {
      if (key in colors) (colors as Record<string, string>)[key] = value
      else extra[key] = value
    }
    colors.nav = colors.side
    colors['nav-hover'] = mix(colors.side, colors.ink, 0.05)
    colors['nav-current'] = mix(colors.side, colors.ink, 0.09)
    text()
  }
  if (look.gray) {
    // Preserve each step's brightness while shifting its hue toward the chosen neutral.
    const seed = channels(grayOptions[look.gray][1])
    const mean = seed.reduce((a, b) => a + b) / 3
    for (const key of ['bg', 'side', 'surface', 'fill', 'line', 'nav', 'nav-current', 'nav-hover', 'ink', 'ink-2', 'ink-3'] as const) {
      const value = channels(tokens.themes.clean[mode][key]).reduce((a, b) => a + b) / 3
      const strength = Math.min(key.startsWith('nav') ? 0.18 : 0.8, (255 - value) / 48, value / 86)
      colors[key] = toHex(seed.map((n) => value + (n - mean) * strength))
    }
    text()
  }
  if (look.accent) {
    colors.primary = look.accent
    colors['on-primary'] = contrast(look.accent, '#ffffff') >= 4.5 ? '#ffffff' : '#000000'
    colors.soft = mix(colors.surface, look.accent, look.dark ? 0.22 : 0.11)
    colors['on-soft'] = readable(look.accent, colors.soft, ink, 6)
    colors.meter = readable(look.accent, colors.fill, ink, 3)
  }
  const factor = [0, 0.5, 1, 1.5, 2][look.radius]
  for (const key of Object.keys(shape) as (keyof typeof shape)[]) {
    if (key === 'r-avatar') shape[key] = Math.min(0.45, shape[key] * factor)
    else if (key.startsWith('r-')) {
      const pill = look.radius === 4 && ['r-tag', 'r-button'].includes(key)
      shape[key] = pill ? 999 : Math.round(shape[key] * factor)
    } else {
      // Round the base once. The compact button and field keep their ±4px offsets.
      const fixed = Math.round(shape[key] * look.scale / 100)
      shape[key] = key.startsWith('text') ? Math.max(12, fixed) : fixed
    }
  }
  const focus = readable(colors.primary, colors.surface, ink, 3)
  // Increase contrast on interaction, including a light accent with dark text.
  const toward = light(colors['on-primary']) > light(colors.primary) ? '#000000' : '#ffffff'
  const hover = mix(colors.primary, toward, 0.09)
  const pressed = mix(colors.primary, toward, 0.18)
  const danger = tokens.tones[mode].danger
  const tinted = (bg: string, fg: string, amount: number) => {
    const next = mix(bg, fg, amount)
    return contrast(next, fg) >= 4.5 ? next : bg
  }
  // The accent changes actions, never the meaning of operational states.
  const edge = (amount: number) => mix(colors.surface, colors.ink, amount * [0.74, 1, 1.48][look.edge])
  if (look.edge !== 1) colors.line = edge(look.dark ? .16 : .105)
  const elevation = look.depth === 1 ? {} : Object.fromEntries(
    ['shadow', 'shadow-hover', 'shadow-main', 'shadow-card', 'shadow-card-hover', 'shadow-pop'].map(key => {
      const isControl = ['shadow', 'shadow-hover', 'shadow-main'].includes(key)
      const outline = (isControl ? 'inset ' : '') + '0 0 0 var(--fu-stroke) var(--fu-' +
        (key.endsWith('hover') ? 'edge-hover' : key === 'shadow-card' ? 'line' : 'edge') + ')'
      const lift = key === 'shadow-pop' ? '0 10px 28px -5px' : isControl ? '0 2px 5px -1px' : '0 5px 16px -4px'
      return [key, look.depth === 0 ? outline : outline + ', ' + lift + ' rgb(0 0 0 / ' + (look.dark ? '.42' : '.13') + ')']
    })
  )
  const vars: Record<string, string> = {
    ...colors, focus,
    'edge': edge(look.dark ? .185 : .135), 'edge-hover': edge(look.dark ? .31 : .225),
    'field-edge': edge(look.dark ? .26 : .195),
    'button-hover': mix(colors.surface, colors.ink, look.dark ? .065 : .032),
    'button-down': mix(colors.surface, colors.ink, look.dark ? .11 : .072),
    'ghost-down': mix(colors.surface, colors.ink, look.dark ? .13 : .095),
    'nav-icon': readable(colors.primary, colors['nav-current'], ink, 3.5),
    'nav-down': mix(colors['nav-current'], colors.ink, .045),
    'control-active': readable(colors.primary, colors.surface, ink, 3),
    'art-shade': ['transparent','var(--fu-shade)','rgb(0 0 0 / .17)'][look.depth],
    'glass-rim': ['.09', '.15', '.25'][look.edge],
    'glass-depth': ['0', '.26', '.42'][look.depth],
    'layer-bg': look.material === 0 ? colors.surface : look.material === 1 ? mix(colors.surface, colors.primary, look.dark ? .065 : .045) : 'color-mix(in srgb, var(--fu-surface) 85%, transparent)',
    'layer-filter': look.material === 2 ? 'blur(18px) saturate(135%)' : 'none',
    scale: String(look.scale / 100),
    'primary-hover': hover, 'primary-pressed': pressed,
    'soft-hover': tinted(colors.soft, colors['on-soft'], 0.05),
    'soft-pressed': tinted(colors.soft, colors['on-soft'], 0.1),
    'danger-hover': tinted(danger.bg, danger.fg, 0.05),
    'danger-pressed': tinted(danger.bg, danger.fg, 0.1),
    ...extra, ...elevation,
    ...(look.depth === 0 ? { 'shadow-modal': 'var(--fu-shadow-pop)' } : {}),
  }
  for (const [k, v] of Object.entries(shape)) vars[k] = k === 'r-avatar' ? String(v) : v + 'px'
  return { colors, shape, vars }
}

export function isCustomized(look: Look) {
  return look.depth !== defaults.depth || look.edge !== defaults.edge || !!look.brand || !!look.accent || look.gray !== defaults.gray || look.scale !== defaults.scale || look.radius !== defaults.radius
}

export function designCss(look: Look) {
  const rule = (dark: boolean) => {
    const vars = resolveLook({ ...look, dark }).vars
    const lines = Object.entries(vars).map(([k, v]) => `  --fu-${k}: ${v};`).join('\n')
    return `html[data-fu-theme="${look.theme}"]${dark ? '.dark' : ':not(.dark)'} {\n${lines}\n}`
  }
  return `/* Load after fastui.css. Use <html data-fu-theme="${look.theme}"${look.dark ? ' class="dark"' : ''}> */\n${rule(false)}\n\n${rule(true)}`
}
