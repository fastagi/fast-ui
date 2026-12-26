import tokens from '../../tokens/themes.json'

/** The design rules. The page, its Markdown and the check in tests/spec.test.ts all read this file. */
type Shape = keyof typeof tokens.themes.clean.shape
type Color = keyof typeof tokens.themes.clean.light
export type ThemeId = keyof typeof tokens.themes
export const themeIds = Object.keys(tokens.themes) as ThemeId[]
export const px = (theme: ThemeId, name: Shape, add = 0) => tokens.themes[theme].shape[name] + add
export const hex = (theme: ThemeId, dark: boolean, name: Color) => tokens.themes[theme][dark ? 'dark' : 'light'][name]

export const principles = [
  ['内容最重', '界面用灰阶，彩色只留给状态。一眼看过去，先看到的是要处理的事。'],
  ['一屏一个主按钮', '最重要的那个决定用实色按钮，其他都用白底或文字按钮。'],
  ['靠留白分组', '先用间距分开，再用细线，最后才用卡片。卡片里不再套卡片。'],
  ['话说短', '按钮写动作，比如“合并”“重试”。不写“确定”“提交操作”。'],
] as const

export const sizes: { name: string; variable: string; base: Shape; add: number; use: string }[] = [
  { name: '小按钮', variable: 'calc(var(--fu-h) - 4px)', base: 'h', add: -4, use: '列表行里、卡片标题旁' },
  { name: '标准按钮', variable: 'var(--fu-h)', base: 'h', add: 0, use: '默认都用它，图标按钮是同样边长的方形' },
  { name: '输入框', variable: 'calc(var(--fu-h) + 4px)', base: 'h', add: 4, use: '输入框、下拉选择' },
]
export const touch = 44

/** Allowed gaps and paddings in pixels, with the Tailwind step that writes them. */
export const spacing: { step: number; px: number }[] = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12].map((step) => ({ step, px: step * 4 }))
export const spacingUse = [
  ['2 到 6', '图标和文字之间，标题和说明之间'],
  ['8 到 12', '按钮之间，一行里的几项之间'],
  ['14 到 20', '卡片内边距，卡片之间'],
  ['24 到 48', '页面边距，两个板块之间'],
] as const

export const radii: { name: string; key: Extract<Shape, `r-${string}`>; use: string }[] = [
  { name: '标签', key: 'r-tag', use: '状态标签、行内代码、键盘选中框' },
  { name: '按钮', key: 'r-button', use: '所有按钮' },
  { name: '控件', key: 'r-control', use: '输入框、菜单项、标签页、卡片里的灰底块' },
  { name: '卡片', key: 'r-card', use: '卡片、列表' },
  { name: '面板', key: 'r-panel', use: '弹窗、整块工作区' },
]
export const radiusNote = '圆点、进度条、计数用全圆。菜单这类包着控件的，外层圆角等于里层圆角加内边距。'

export const type: { name: string; key: Extract<Shape, `text${string}`>; leading: number; weight: 400 | 500; use: string }[] = [
  { name: '页面标题', key: 'text-page', leading: 28, weight: 500, use: '每页一个' },
  { name: '卡片标题', key: 'text-title', leading: 20, weight: 500, use: '卡片和弹窗的标题' },
  { name: '正文', key: 'text', leading: 20, weight: 400, use: '默认字号，按钮也用它。大段阅读时行高 22' },
  { name: '辅助', key: 'text-2', leading: 18, weight: 400, use: '时间、说明、标签、代码。最小就到这里' },
  { name: '大数字', key: 'text-figure', leading: 32, weight: 500, use: '预算、用量这类要一眼看清的数' },
]

export const buttons = [
  { variant: 'primary', name: '主按钮', sample: '合并', use: '实色底。这一屏最重要的决定，最多一个' },
  { variant: 'secondary', name: '次按钮', sample: '打回', use: '白底细边。其他操作，包括右上角的“新建”' },
  { variant: 'ghost', name: '文字按钮', sample: '稍后再说', use: '最不重要的操作，工具栏图标' },
  { variant: 'danger', name: '危险按钮', sample: '终止', use: '停止、删除。要先弹窗确认' },
] as const
export const buttonRules = [
  '主按钮用主题的主色，默认是石墨灰，不用纯黑',
  '宽度跟着文字走，不特意拉宽',
  '卡片里靠左排，主按钮在最左边',
  '弹窗里靠右排，主按钮在最右边，“取消”在它左边',
  '点了以后按钮自己转圈，宽度不变，不能再点',
  '不能点时变灰，并用提示说明原因',
  '只有图标的按钮要写 aria-label',
]

export const colors: { name: string; key: Color; use: string }[] = [
  { name: '页面底色', key: 'bg', use: '最底层' },
  { name: '侧栏底色', key: 'side', use: '侧栏、右侧面板' },
  { name: '卡片底色', key: 'surface', use: '卡片、输入框、菜单' },
  { name: '灰底', key: 'fill', use: '代码块、不可点的按钮' },
  { name: '选中底色', key: 'soft', use: '当前菜单项、自己发的消息' },
  { name: '分隔线', key: 'line', use: '行与行之间' },
  { name: '主要文字', key: 'ink', use: '标题、正文' },
  { name: '次要文字', key: 'ink-2', use: '说明、图标' },
  { name: '弱文字', key: 'ink-3', use: '时间、占位文字' },
  { name: '主色', key: 'primary', use: '主按钮、勾选' },
  { name: '进度色', key: 'meter', use: '占用条、进度条' },
]
export const tones = [
  { tone: 'attention', name: '等你处理', use: '需要人来做决定。只有这种情况用黄色' },
  { tone: 'running', name: '进行中', use: '正在干活，圆点会呼吸' },
  { tone: 'success', name: '通过', use: '完成、在线、已合并' },
  { tone: 'warning', name: '失去连接', use: '还能用，但有风险' },
  { tone: 'danger', name: '失败', use: '失败、冲突、被拒' },
  { tone: 'neutral', name: '已暂停', use: '排队、暂停、跳过' },
] as const

export const shadows = [
  { name: '控件', variable: '--fu-shadow', use: '按钮、输入框' },
  { name: '悬停', variable: '--fu-shadow-hover', use: '鼠标移上去' },
  { name: '选中', variable: '--fu-shadow-on', use: '单选卡片被选中' },
  { name: '卡片', variable: '--fu-shadow-card', use: '卡片、列表' },
  { name: '浮层', variable: '--fu-shadow-pop', use: '菜单、弹窗、提示' },
] as const

export const icons = [
  { size: 12, step: 3, use: '状态小圆里，线宽 2.5' },
  { size: 14, step: 3.5, use: '小按钮和标签里' },
  { size: 16, step: 4, use: '默认，按钮和菜单' },
  { size: 20, step: 5, use: '列表左侧、手机底部导航' },
] as const

export const motion = [
  { name: '快', variable: '--fu-fast', ms: 140, use: '按下、箭头转向' },
  { name: '标准', variable: '--fu-base', ms: 240, use: '状态变色、标签页滑动' },
  { name: '慢', variable: '--fu-slow', ms: 600, use: '进度条变长' },
] as const

export const never = [
  '写死颜色、圆角和字号。用 `--fu-*` 变量，换主题才会一起变',
  '用 600 以上的粗体。层级靠字号和灰度，最重 500',
  '用渐变、发光、彩色大背景',
  '只靠颜色表达状态。旁边一定有文字或图标',
  '文字和底色对比度低于 4.5',
]

const row = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n')
const names = themeIds.map((id) => tokens.themes[id].title)

export const specMarkdown = () => `# 设计规范

> 标准风格是清爽（clean）：灰阶为主，石墨灰按钮，彩色只表示状态，细线加轻阴影。雾蓝和暖沙是它的变体。
> 尺寸单位都是像素。写组件时用变量，不写死数值。

## 原则

${principles.map(([title, text]) => `- ${title}：${text}`).join('\n')}

## 按钮

${table(['写法', '名称', '什么时候用'], buttons.map((b) => [`\`variant="${b.variant}"\``, b.name, b.use]))}

${buttonRules.map((rule) => `- ${rule}`).join('\n')}

## 高度

${table(['名称', '变量', ...names, '用在哪'], sizes.map((s) => [s.name, `\`${s.variable}\``, ...themeIds.map((id) => px(id, s.base, s.add)), s.use]))}

触屏上能点的东西至少 ${touch} 高。

## 圆角

${table(['名称', '变量', ...names, '用在哪'], radii.map((r) => [r.name, `\`--fu-${r.key}\``, ...themeIds.map((id) => px(id, r.key)), r.use]))}

${radiusNote}

## 间距

只用这些值：${spacing.map((s) => s.px).join('、')}。

${table(['间距', '用在哪'], spacingUse)}

卡片内边距用 \`--fu-pad\`（${themeIds.map((id) => `${tokens.themes[id].title} ${px(id, 'pad')}`).join('，')}），列表行上下用 \`--fu-row\`（${themeIds.map((id) => `${tokens.themes[id].title} ${px(id, 'row')}`).join('，')}）。

## 文字

${table(['名称', '变量', ...names, '行高', '字重', '用在哪'], type.map((t) => [t.name, `\`--fu-${t.key}\``, ...themeIds.map((id) => px(id, t.key)), t.leading, t.weight, t.use]))}

中文用思源黑体，英文和数字用 Inter，代码用 Geist Mono。会变的数字加 \`tabular-nums\`，免得跳动。

## 颜色

${table(['名称', '变量', ...names.flatMap((name) => [`${name}浅色`, `${name}深色`]), '用在哪'], colors.map((c) => [c.name, `\`--fu-${c.key}\``, ...themeIds.flatMap((id) => [hex(id, false, c.key), hex(id, true, c.key)]), c.use]))}

## 状态色

每种状态有底色 \`-bg\`、文字 \`-fg\`、圆点 \`-dot\` 三个变量，比如 \`--fu-attention-bg\`。三套主题共用。

${table(['状态', '意思'], tones.map((t) => [`\`${t.tone}\``, t.use]))}

## 阴影

${table(['名称', '变量', '用在哪'], shadows.map((s) => [s.name, `\`${s.variable}\``, s.use]))}

## 图标

只用 lucide，线宽 2。

${table(['大小', '用在哪'], icons.map((i) => [i.size, i.use]))}

## 动效

${table(['名称', '变量', '毫秒', '用在哪'], motion.map((m) => [m.name, `\`${m.variable}\``, m.ms, m.use]))}

系统设了减少动效时全部停掉。

## 不要这样做

${never.map((text) => `- ${text}`).join('\n')}
`
