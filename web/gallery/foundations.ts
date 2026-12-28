import tokens from '../../tokens/themes.json'
import { defaults, mix, resolveLook, type Look } from './theme-design'

export const groups = [
  ['表面', 'Surfaces', 'bg surface side fill line edge edge-hover', '/components/card'],
  ['文字', 'Content', 'ink ink-2 ink-3', '/components/agent-card'],
  [
    '按钮',
    'Buttons',
    'primary primary-hover primary-pressed on-primary soft soft-hover soft-pressed on-soft button-hover button-down ghost-down',
    '/components/button',
  ],
  ['表单', 'Controls', 'field-edge focus control-active meter', '/components/field'],
  ['导航', 'Navigation', 'nav nav-hover nav-current nav-down nav-icon', '/screens/inbox'],
  [
    '状态',
    'Status',
    Object.keys(tokens.tones.light)
      .flatMap((id) => ['fg', 'bg', 'dot'].map((key) => id + '-' + key))
      .join(' '),
    '/components/status-badge',
  ],
] as const
export const names: Record<string, string> = {
  bg: '画布',
  surface: '卡片底色',
  side: '侧栏',
  fill: '浅填充',
  line: '分隔线',
  edge: '控件描边',
  'edge-hover': '悬浮描边',
  ink: '正文',
  'ink-2': '辅助文字',
  'ink-3': '说明文字',
  primary: '主操作',
  'primary-hover': '主操作悬浮',
  'primary-pressed': '主操作按下',
  'on-primary': '主操作文字',
  soft: '浅色强调',
  'soft-hover': '浅色悬浮',
  'soft-pressed': '浅色按下',
  'on-soft': '强调文字',
  'button-hover': '次按钮悬浮',
  'button-down': '次按钮按下',
  'ghost-down': '透明按钮按下',
  'field-edge': '输入框描边',
  focus: '焦点环',
  'control-active': '选中标记',
  meter: '进度条',
  nav: '导航底色',
  'nav-hover': '导航悬浮',
  'nav-current': '当前页面',
  'nav-down': '导航按下',
  'nav-icon': '选中图标',
  running: '运行中',
  success: '成功',
  attention: '待处理',
  warning: '警告',
  danger: '危险',
  neutral: '中性',
  fg: '文字',
  dot: '指示点',
}
export function label(id: string, en: boolean) {
  if (en) return id.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase())
  const [tone, part] = id.split('-')
  return names[id] ?? names[tone] + (part === 'bg' ? '背景' : names[part])
}
export function palette(look: Look) {
  const { vars } = resolveLook(look)
  const tones = tokens.tones[look.dark ? 'dark' : 'light']
  const result: Record<string, string> = {}
  for (const [, , keys] of groups) for (const key of keys.split(' ')) result[key] = vars[key]
  for (const [id, values] of Object.entries(tones))
    for (const [k, v] of Object.entries(values)) result[id + '-' + k] = v
  return result
}
export function ramps(look: Look) {
  const { colors: c } = resolveLook({ ...look, dark: false })
  return [c.ink, c.primary, '#0f946b', '#d48514', '#dc4059', '#8256da'].map((base, i) =>
    [0.045, 0.085, 0.14, 0.21, 0.31, 0.44, 0.6, 0.8, 1, 1.18, 1.34, 1.55].map((weight) =>
      i === 0
        ? mix('#ffffff', base, Math.min(1, weight / 1.55))
        : weight <= 1
          ? mix('#ffffff', base, weight)
          : mix(base, '#10121b', weight - 1),
    ),
  )
}
export function formats(hex: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const [r, g, b] = rgb.map((n) => n / 255)
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    d = hi - lo,
    light = (hi + lo) / 2
  const hue = !d ? 0 : 60 * (hi === r ? (g - b) / d : hi === g ? (b - r) / d + 2 : (r - g) / d + 4)
  const [x, y, z] = [r, g, b].map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  // Linear sRGB → OKLab → cylindrical OKLCH.
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z)
  const m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z)
  const s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.hypot(a, B)
  return {
    HEX: hex.toUpperCase(),
    RGB: 'rgb(' + rgb.join(' ') + ')',
    HSL:
      'hsl(' +
      Math.round((hue + 360) % 360) +
      ' ' +
      Math.round(d ? (100 * d) / (1 - Math.abs(2 * light - 1)) : 0) +
      '% ' +
      Math.round(light * 100) +
      '%)',
    OKLCH:
      'oklch(' +
      (100 * L).toFixed(2) +
      '% ' +
      C.toFixed(4) +
      ' ' +
      (C < 0.00001 ? 0 : ((Math.atan2(B, a) * 180) / Math.PI + 360) % 360).toFixed(1) +
      ')',
  }
}
export function foundationMarkdown(colors: boolean) {
  const light = palette(defaults),
    dark = palette({ ...defaults, dark: true })
  const rules =
    '主操作用 primary，次操作用 secondary，工具栏用 ghost。错误和危险操作配文字。正文与背景目标 4.5:1，键盘焦点与相邻表面目标 3:1。'
  return colors
    ? [
        '# 颜色系统',
        rules,
        '黑白灰与柔雾默认预设。主题更改时引用变量，不要硬编码示例值。',
        '|变量|用途|浅色|深色|\n|---|---|---|---|\n' +
          Object.keys(light)
            .map((k) => '|--fu-' + k + '|' + label(k, false) + '|' + light[k] + '|' + dark[k] + '|')
            .join('\n'),
      ].join('\n\n')
    : '# 设计基础\n\n' +
        rules +
        '\n\n使用 4px 间距网格，1px 描边，2px 焦点环。控件、卡片、弹窗依次使用 --fu-shadow、--fu-shadow-card、--fu-shadow-modal。使用 --fu-fast 和 --fu-base，并尊重减少动效。\n'
}
