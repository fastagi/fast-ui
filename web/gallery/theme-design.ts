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
export type Look = { material: number; theme: Theme; dark: boolean; accent: string; gray: number; radius: number; scale: number }
export const defaults: Look = { material: 0, theme: 'clean', dark: false, accent: '', gray: 0, radius: 2, scale: 100 }

/** Starting points drawn from public brand styles: accent, neutral, corners and mode on top of a FastUI theme. Not official themes. */
export const brandLooks: readonly { name: string; look: Omit<Look, 'material'> }[] = [
  { name: 'Linear', look: { theme: 'clean', dark: true, accent: '#5e6ad2', gray: 4, radius: 2, scale: 100 } },
  { name: 'Stripe', look: { theme: 'clean', dark: false, accent: '#533afd', gray: 2, radius: 1, scale: 100 } },
  { name: 'Vercel', look: { theme: 'swiss', dark: false, accent: '#171717', gray: 1, radius: 2, scale: 100 } },
  { name: 'GitHub', look: { theme: 'clean', dark: false, accent: '#08872b', gray: 2, radius: 2, scale: 100 } },
  { name: 'Notion', look: { theme: 'clean', dark: false, accent: '#5645d4', gray: 5, radius: 1, scale: 100 } },
  { name: 'Supabase', look: { theme: 'clean', dark: true, accent: '#3ecf8e', gray: 1, radius: 2, scale: 100 } },
  { name: 'Apple', look: { theme: 'clean', dark: false, accent: '#0066cc', gray: 1, radius: 4, scale: 100 } },
  { name: 'Airbnb', look: { theme: 'clean', dark: false, accent: '#ff385c', gray: 1, radius: 2, scale: 105 } },
  { name: 'Spotify', look: { theme: 'clean', dark: true, accent: '#1ed760', gray: 1, radius: 4, scale: 100 } },
  { name: 'Claude', look: { theme: 'sand', dark: false, accent: '#cc785c', gray: 5, radius: 2, scale: 100 } },
]

export function normalize(input: Partial<Look>): Look {
  return {
    theme: typeof input?.theme === 'string' && Object.hasOwn(tokens.themes, input.theme) ? input.theme : 'clean',
    material: input?.material === 3 ? 1 : Number.isInteger(input?.material) && materials[input.material!] ? input.material! : 0,
    dark: input?.dark === true,
    accent: typeof input?.accent === 'string' && /^#[0-9a-f]{6}$/i.test(input.accent) ? input.accent.toLowerCase() : '',
    gray: Number.isInteger(input?.gray) && grayOptions[input.gray!] ? input.gray! : 0,
    radius: Number.isInteger(input?.radius) && corners[input.radius!] ? input.radius! : 2,
    scale: scales.find((s) => s === input?.scale) ?? 100,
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
  if (look.gray) {
    // Preserve each step's brightness while shifting its hue toward the chosen neutral.
    const seed = channels(grayOptions[look.gray][1])
    const mean = seed.reduce((a, b) => a + b) / 3
    for (const key of ['bg', 'side', 'surface', 'fill', 'line', 'nav', 'nav-current', 'nav-hover', 'ink', 'ink-2', 'ink-3'] as const) {
      const value = channels(tokens.themes.clean[mode][key]).reduce((a, b) => a + b) / 3
      const strength = Math.min(key.startsWith('nav') ? 0.18 : 0.8, (255 - value) / 48, value / 86)
      colors[key] = toHex(seed.map((n) => value + (n - mean) * strength))
    }
    for (const key of ['ink', 'ink-2', 'ink-3'] as const) {
      for (const bg of ['bg', 'side', 'surface', 'fill', 'nav'] as const) colors[key] = readable(colors[key], colors[bg], ink)
    }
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
  const vars: Record<string, string> = {
    ...colors, focus,
    'layer-bg': look.material === 0 ? colors.surface : look.material === 1 ? mix(colors.surface, colors.primary, look.dark ? .065 : .045) : 'color-mix(in srgb, var(--fu-surface) 85%, transparent)',
    'layer-filter': look.material === 2 ? 'blur(18px) saturate(135%)' : 'none',
    scale: String(look.scale / 100),
    'primary-hover': hover, 'primary-pressed': pressed,
    'soft-hover': tinted(colors.soft, colors['on-soft'], 0.05),
    'soft-pressed': tinted(colors.soft, colors['on-soft'], 0.1),
    'danger-hover': tinted(danger.bg, danger.fg, 0.05),
    'danger-pressed': tinted(danger.bg, danger.fg, 0.1),
  }
  for (const [k, v] of Object.entries(shape)) vars[k] = k === 'r-avatar' ? String(v) : v + 'px'
  return { colors, shape, vars }
}

export function isCustomized(look: Look) {
  return !!look.accent || look.gray !== defaults.gray || look.scale !== defaults.scale || look.radius !== defaults.radius
}

export function designCss(look: Look) {
  const rule = (dark: boolean) => {
    const vars = resolveLook({ ...look, dark }).vars
    const lines = Object.entries(vars).map(([k, v]) => `  --fu-${k}: ${v};`).join('\n')
    return `html[data-fu-theme="${look.theme}"]${dark ? '.dark' : ':not(.dark)'} {\n${lines}\n}`
  }
  return `/* Load after fastui.css. Use <html data-fu-theme="${look.theme}"${look.dark ? ' class="dark"' : ''}> */\n${rule(false)}\n\n${rule(true)}`
}
