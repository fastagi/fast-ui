import { controlSpecs, metricsFor } from './control-spec'
import tokens from '../../tokens/themes.json'

/** The design rules. The page, its Markdown and the check in tests/spec.test.ts all read this file. */
type Shape = keyof typeof tokens.themes.clean.shape
type Color = keyof typeof tokens.themes.clean.light
export type ThemeId = keyof typeof tokens.themes
export const themeIds = Object.keys(tokens.themes) as ThemeId[]
export const px = (theme: ThemeId, name: Shape, add = 0) => tokens.themes[theme].shape[name] + add
export const hex = (theme: ThemeId, dark: boolean, name: Color) => tokens.themes[theme][dark ? 'dark' : 'light'][name]

export const principles = [
  ['内容最重', '大面积用中性色，主色标出操作，状态色标出进展。一眼看过去，先看到的是要处理的事。'],
  ['按后果安排按钮', '一个操作区最多突出一个决定。同权的决定用相同的边界，工具栏的次要动作保持透明。'],
  ['靠留白分组', '先用间距分开，再用细线，最后才用卡片。卡片里不再套卡片。'],
  ['选中和完成分开', '选中项用主题浅色，完成步骤用绿色对勾。骨架屏和空进度槽用中性灰。'],
  ['浮层跟随主题', '菜单、提示和通知用卡片底色与浮层阴影。操作用浅色强调，错误信息用危险色。'],
  ['先给结论，再给依据', '任务列表保留状态、负责人和下一步。日志、证据与更多操作按需展开。'],
  ['可以恢复的动作就地恢复', '归档给撤销，提交失败留住原文。只有无法撤销的高代价操作才需要再次确认。'],
  ['动效只解释变化', '跟随内容高度，更新变化的数位。频繁输入和减少动态效果模式直接给出最终值。'],
  ['给 Agent 可复查的材料', '截图只包含选中的状态或预览，另附主题、参数与用途。复制前核对内容。'],
  ['话说短', '按钮写动作，比如“合并”“重试”。不写“确定”“提交操作”。'],
] as const

export const sizes: { name: string; variable: string; base: Shape; add: number; use: string }[] = [
  { name: '小按钮', variable: 'var(--fu-h-sm)', base: 'h', add: -4, use: '列表行里、卡片标题旁' },
  { name: '标准按钮', variable: 'var(--fu-h)', base: 'h', add: 0, use: '默认都用它，图标按钮是同样边长的方形' },
  { name: '输入框', variable: 'var(--fu-h-field)', base: 'h', add: 4, use: '输入框、下拉选择' },
]
export const touch = 44
export const lines = [
  { name: '分隔线', variable: '--fu-line', use: '相邻行只画一条，避免两侧边框叠加', width: 1 },
  { name: '控件边缘', variable: '--fu-edge', use: '次按钮向内描边，悬停只改变颜色和阴影', width: 1 },
  { name: '输入框', variable: '--fu-field-edge', use: '保持内描边，错误时换色，焦点环单独绘制', width: 1 },
  { name: '焦点环', variable: '--fu-focus', use: '按钮和输入框向外偏移 2px，不挤动相邻控件', width: 2 },
] as const
export const pixelRules = [
  '以 CSS px 标注尺寸。控件高度、左右内边距和圆角取整。百分比布局、动画过程和 SVG 曲线允许小数。',
  '标准高度按预设和缩放比例计算，四舍五入一次。小按钮减 4px，默认输入框加 4px。并排工具栏可以统一使用标准高度。',
  '线条保持 1px，通过颜色区分层次。不要靠 0.5px 或叠两条线调整轻重。SVG 描边按图标坐标系计算。',
  '以浏览器 100% 缩放检查原尺寸。系统显示比例和浏览器缩放会影响实际设备像素，目录缩略图不能作为量尺。',
  '这些尺寸适用于 FastUI 原生 Web 控件。通用组件保留上游规格，整体缩放后可能出现小数。',
]
export function buttonDimensions(shape: typeof tokens.themes.clean.shape, small: boolean) {
  return {
    height: shape.h - (small ? 4 : 0),
    padding: shape.px - (small ? 2 : 0),
    font: small ? shape['text-2'] : shape.text,
    radius: shape['r-button'],
    icon: small ? 14 : 16,
    gap: 6,
  }
}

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
  { variant: 'primary', name: '主按钮', sample: '保存', use: '表单提交、创建或发布。一个操作区最多突出一个决定。' },
  { variant: 'soft', name: '浅色强调', sample: '允许', use: '卡片内的局部操作，权限范围和后果应比按钮更醒目。' },
  { variant: 'secondary', name: '次按钮', sample: '取消', use: '取消、返回或查看详情。同权选择可全部用次按钮。' },
  { variant: 'ghost', name: '文字按钮', sample: '更多', use: '工具栏与列表的辅助操作。展开或选中后保留标记。' },
  { variant: 'danger', name: '危险操作', sample: '删除', use: '不可撤销的删除或终止。确认前说明后果，焦点先落在取消。' },
] as const

export const buttonStates = [
  ['rest', '默认', '主操作用实色，次操作用描边。两个选项同样重要时，都用次按钮。'],
  ['hover', '悬停', '指针经过时加深底色或边线，不改变位置，也不提前表示已选中。'],
  ['down', '按下', '按住时底色加深，投影向内收。松开后恢复，文字和图标保持原位。'],
  ['focus', '键盘焦点', 'Tab 导航时显示 2px 焦点环，外移 2px。焦点只说明下一次操作会落在哪里。'],
  ['loading', '处理中', '仅当前操作显示进度，保留原宽度并阻止重复提交。失败后保留输入并允许重试。'],
  ['disabled', '不可用', '缺少必要条件时禁用，在按钮附近解释原因。需要保留键盘入口时提供可聚焦的说明。'],
] as const

export const actionCases = [
  ['保存设置', '输入有效且有改动时才可保存。失败时保留输入，重试成功后恢复为未修改状态。'],
  ['权限审批', '只在本次授权的范围清楚时轻量强调允许。拒绝始终可见，不默认替用户做决定。'],
  ['筛选列表', '按下是瞬时反馈，选中会持续。切换后同时显示勾号和匹配数量，取消后还原列表。'],
  ['删除记录', '不可撤销的操作先确认。说明删除对象，默认聚焦取消，按 Esc 可以安全退出。'],
] as const

export const buttonRules = [
  '主按钮用主题的主色，清爽主题默认用蓝色',
  '文字宽度随内容变化，图标与文字相距 6px，同组按钮优先间隔 8px',
  '短标签保持标准高度。长标签允许换行，按钮随内容增高，保留左右内边距。',
  '按下不缩放，加载时保留原内容占位。图标按钮宽高相等',
  '卡片里靠左排，主按钮在最左边',
  '弹窗里靠右排，主按钮在最右边，“取消”在它左边',
  '点了以后按钮自己转圈，宽度不变，不能再点',
  '不能点时变灰，并用提示说明原因',
  '只有图标的按钮要写 aria-label',
]

export const colorRule = `页面和卡片用中性色，主色留给主要操作，选中态和浅色按钮配专用文字色。文字与底色的对比度至少为 ${tokens.minTextContrast}∶1。`
export const pairs = [
  { name: '页面标题', sample: '任务概览', fg: 'ink', bg: 'bg' },
  { name: '侧栏导航', sample: '我的任务', fg: 'ink-2', bg: 'nav' },
  { name: '卡片正文', sample: '修复登录状态', fg: 'ink', bg: 'surface' },
  { name: '辅助信息', sample: '2 分钟前更新', fg: 'ink-3', bg: 'surface' },
  { name: '当前选项', sample: '分配给我', fg: 'on-soft', bg: 'soft' },
  { name: '主要操作', sample: '新建任务', fg: 'on-primary', bg: 'primary' },
] as const satisfies readonly { name: string; sample: string; fg: Color; bg: Color }[]

export const toneColors = (dark: boolean, tone: typeof tones[number]['tone']) =>
  tokens.tones[dark ? 'dark' : 'light'][tone]

export const colors: { name: string; key: Color; use: string }[] = [
  { name: '页面底色', key: 'bg', use: '最底层' },
  { name: '导航底色', key: 'nav', use: '组件目录与工作台侧栏' },
  { name: '导航悬停', key: 'nav-hover', use: '正在指向的导航项' },
  { name: '当前页面', key: 'nav-current', use: '已选中导航项，配合主文字色' },
  { name: '辅助面板', key: 'side', use: '预览画布和辅助面板' },
  { name: '卡片底色', key: 'surface', use: '卡片、输入框、菜单' },
  { name: '灰底', key: 'fill', use: '代码块、不可点的按钮' },
  { name: '选中底色', key: 'soft', use: '当前菜单项、浅色按钮、自己发的消息' },
  { name: '分隔线', key: 'line', use: '行与行之间' },
  { name: '主要文字', key: 'ink', use: '标题、正文' },
  { name: '次要文字', key: 'ink-2', use: '说明、图标' },
  { name: '弱文字', key: 'ink-3', use: '时间、占位文字' },
  { name: '主色', key: 'primary', use: '主按钮、勾选' },
  { name: '主色上的文字', key: 'on-primary', use: '主按钮文字和图标' },
  { name: '选中项文字', key: 'on-soft', use: '选中项和浅色按钮的文字与图标' },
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
  { name: '按钮', variable: '--fu-shadow', use: '次按钮、选中标签页' },
  { name: '输入控件', variable: '--fu-field', use: '输入框、下拉选择' },
  { name: '输入悬停', variable: '--fu-field-hover', use: '加深输入控件的边线' },
  { name: '输入错误', variable: '--fu-field-error', use: '配合错误说明使用' },
  { name: '按钮悬停', variable: '--fu-shadow-hover', use: '按钮内描边加深' },
  { name: '选中', variable: '--fu-shadow-on', use: '单选卡片被选中' },
  { name: '卡片', variable: '--fu-shadow-card', use: '卡片、列表' },
  { name: '浮层', variable: '--fu-shadow-pop', use: '菜单、弹窗、提示、通知' },
] as const

export const icons = [
  { size: 12, step: 3, use: '状态小圆里，线宽 2.5' },
  { size: 14, step: 3.5, use: '小按钮和标签里' },
  { size: 16, step: 4, use: '默认，按钮和菜单' },
  { size: 20, step: 5, use: '列表左侧、手机底部导航' },
] as const

export const motion = [
  { name: '快', variable: '--fu-fast', ms: 120, use: '按下、箭头转向' },
  { name: '标准', variable: '--fu-base', ms: 200, use: '状态变色、标签页滑动' },
  { name: '慢', variable: '--fu-slow', ms: 420, use: '进度条变长' },
] as const

export const never = [
  '写死颜色、圆角和字号。用 `--fu-*` 变量，换主题才会一起变',
  '用 600 以上的粗体。层级靠字号和灰度，最重 500',
  '用大面积装饰渐变或发光替代内容层级。品牌标志与独立插画示例分开处理',
  '只靠颜色表达状态。旁边一定有文字或图标',
  '文字和底色对比度低于 4.5',
]

const row = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n')
const names = themeIds.map((id) => tokens.themes[id].title)

export const specMarkdown = () => `# 设计规范

> 标准风格是清爽（clean）：灰阶为主，蓝色主按钮，状态色标记进展，细线加轻阴影。黑白灰重视对齐，雾蓝偏紧凑，暖沙偏宽松。
> 尺寸单位都是像素。写组件时用变量，不写死数值。

## 按钮交互状态

${table(['状态', '表现和行为'], buttonStates.map(([, title, note]) => [title, note]))}

${table(['场景', '搭配规则'], actionCases)}

${controlSpecs.map((group) => [
  '## ' + group.title + '状态',
  metricsFor(group, tokens.themes.clean.shape),
  table(['状态', '颜色角色', '交互规则'], group.samples.map(([, title, rule, colors]) =>
    [title, Object.entries(colors).map(([role, token]) => role + ' ' + token).join(' · '), rule])),
].join('\n\n')).join('\n\n')}

## 线条与像素

${table(['用途', '色值变量', '线宽', '规则'], lines.map((l) => [l.name, l.variable, l.width + 'px', l.use]))}

${pixelRules.map((rule) => `- ${rule}`).join('\n')}

## 品牌、材质与动效

品牌标识使用 /fastui.svg，单色使用 /fastui-mono.svg。每侧最少留出标志宽度的四分之一。控件主色可换，品牌标识保持独立。
正文使用实底，顶栏和浮层可以选择柔雾或玻璃。液态玻璃组件单独从 /glass 选用，只影响使用它的组件。玻璃只在背景滤镜可用、系统未要求降低透明度时生效。
数字只移动发生变化的位，符号保持稳定。密集表格使用静态数字。状态文字切换后容器适应新高度，保持焦点位置。

## 按钮尺寸（100%）

${table(['主题', '规格', '高度', '单侧内边距', '字号', '图标', '图文间隔', '圆角'], themeIds.flatMap((id) => [false, true].map((small) => {
  const d = buttonDimensions(tokens.themes[id].shape, small)
  return [tokens.themes[id].title, small ? 'sm' : 'md', d.height, d.padding, d.font, d.icon, d.gap, d.radius]
})))}

## 基础配色

${colorRule}

${table(['用途', '文字', '底色'], pairs.map((p) => [p.name, `--fu-${p.fg}`, `--fu-${p.bg}`]))}

## 原则

${principles.map(([title, text]) => `- ${title}：${text}`).join('\n')}

## 按钮

${table(['写法', '名称', '什么时候用'], buttons.map((b) => [`\`variant="${b.variant}"\``, b.name, b.use]))}

${buttonRules.map((rule) => `- ${rule}`).join('\n')}

## 高度

${table(['名称', '变量', ...names, '用在哪'], sizes.map((s) => [s.name, `\`${s.variable}\``, ...themeIds.map((id) => px(id, s.base, s.add)), s.use]))}

粗指针下，FastUI 按钮的最小点击区域为 ${touch} × ${touch} CSS px。

## 圆角

${table(['名称', '变量', ...names, '用在哪'], radii.map((r) => [r.name, `\`--fu-${r.key}\``, ...themeIds.map((id) => px(id, r.key)), r.use]))}

${radiusNote}

## 间距

只用这些值：${spacing.map((s) => s.px).join('、')}。

${table(['间距', '用在哪'], spacingUse)}

卡片内边距用 \`--fu-pad\`（${themeIds.map((id) => `${tokens.themes[id].title} ${px(id, 'pad')}`).join('，')}），列表行上下用 \`--fu-row\`（${themeIds.map((id) => `${tokens.themes[id].title} ${px(id, 'row')}`).join('，')}）。

## 文字

${table(['名称', '变量', ...names, '行高', '字重', '用在哪'], type.map((t) => [t.name, `\`--fu-${t.key}\``, ...themeIds.map((id) => px(id, t.key)), t.leading, t.weight, t.use]))}

中文优先用苹方，回退到思源黑体，英文和数字用 Inter，代码用 Geist Mono。会变的数字加 \`tabular-nums\`，免得跳动。

## 颜色

${table(['名称', '变量', ...names.flatMap((name) => [`${name}浅色`, `${name}深色`]), '用在哪'], colors.map((c) => [c.name, `\`--fu-${c.key}\``, ...themeIds.flatMap((id) => [hex(id, false, c.key), hex(id, true, c.key)]), c.use]))}

## 状态色

每种状态有底色 \`-bg\`、文字 \`-fg\`、圆点 \`-dot\` 三个变量，比如 \`--fu-attention-bg\`。四套主题共用。

${table(['状态', '用途', '浅色文字 / 底色', '深色文字 / 底色'], tones.map((t) => [t.tone, t.use, ...[false, true].map((dark) => {
  const { fg, bg } = toneColors(dark, t.tone)
  return `${fg} / ${bg}`
})]))}

## 阴影

${table(['名称', '变量', '用在哪'], shadows.map((s) => [s.name, `\`${s.variable}\``, s.use]))}

## 图标

常规 Lucide 图标线宽 1.75，状态标记可单独加重。

${table(['大小', '用在哪'], icons.map((i) => [i.size, i.use]))}

## 动效

${table(['名称', '变量', '毫秒', '用在哪'], motion.map((m) => [m.name, `\`${m.variable}\``, m.ms, m.use]))}

系统设了减少动效时全部停掉。

## 不要这样做

${never.map((text) => `- ${text}`).join('\n')}
`
