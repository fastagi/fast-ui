export type ControlKind = 'field' | 'dropdown' | 'switch' | 'checkbox' | 'sidebar'
type Sample = [key: string, label: string, rule: string, colors: Record<string, string>]
export interface ControlSpec {
  kind: ControlKind
  title: string
  metrics: string
  initial: string
  samples: Sample[]
}

const empty = { 底色: 'surface', 占位: 'ink-3', 描边: 'field-edge' }
const focused = { 底色: 'surface', 文字: 'ink', 描边: 'focus', 焦点环: 'focus' }
const off = { 轨道: 'track', 滑块: 'white' }
const on = { 轨道: 'primary', 滑块: 'on-primary' }
const tick = { 填充: 'primary', 标记: 'on-primary', 描边: 'focus' }
const nav = { 底色: 'nav', 文字: 'ink-2', 图标: 'ink-3' }
const current = { 底色: 'nav-current', 文字: 'ink', 图标: 'nav-icon' }

export const controlSpecs: ControlSpec[] = [
  {
    kind: 'field', title: '输入框', initial: 'focus',
    metrics: '高 {field}px · 左右 {px}px · 标签间距 6px · 内描边 1px',
    samples: [
      ['idle', '空白', '用标签说明字段用途，占位文字只给出填写示例。', empty],
      ['hover', '悬停', '只加深轮廓，内边距和文字位置保持不变。', { ...empty, 描边: 'field-hover' }],
      ['focus', '聚焦', '内线切换到强调色，外留 2px 空隙再画 2px 焦点环。', focused],
      ['filled', '已填写', '失焦后恢复细线，内容使用正文色，和占位文字拉开对比。', { 底色: 'surface', 文字: 'ink', 描边: 'field-edge' }],
      ['error', '校验错误', '失焦后校验，在字段下方 6px 写明修正方法。悬停时保留错误线。', { 底色: 'surface', 文字: 'ink', 描边: 'danger-fg' }],
      ['invalidFocus', '错误聚焦', '重新编辑时保留错误色，修正后立即恢复普通焦点环。', { 底色: 'surface', 文字: 'ink', 描边: 'danger-fg', 焦点环: 'danger-fg' }],
      ['readonly', '只读', '允许 Tab 聚焦和复制，移入时保持原边框。', { 底色: 'bg', 文字: 'ink-2', 描边: 'field-edge' }],
      ['disabled', '禁用', '跳过键盘焦点，使用浅填充和弱文字，在附近说明不可编辑的原因。', { 底色: 'fill', 文字: 'ink-3', 描边: 'field-edge' }],
    ],
  },
  {
    kind: 'dropdown', title: '下拉菜单', initial: 'highlight',
    metrics: '行高 ≥ 32px · 左右 10px · 面板内距 4px · 浮层间距 6px',
    samples: [
      ['idle', '收起', '未选择时显示占位，箭头固定在右侧。', empty],
      ['hover', '悬停', '触发器与输入框共用 1px 内描边，移动指针不改变值。', { ...empty, 描边: 'field-hover' }],
      ['focus', '键盘聚焦', 'Tab 到达触发器，按空格、回车或方向键展开。', focused],
      ['open', '展开', '箭头向上，触发器保留强调色轮廓。Esc 关闭并返回触发器。', { 底色: 'surface', 文字: 'ink', 描边: 'focus' }],
      ['option', '普通选项', '整行可点，触屏行高至少 44px。', { 底色: 'surface', 文字: 'ink' }],
      ['highlight', '悬停 / 键盘高亮', '指针和方向键共用浅色高亮。按回车才提交，移动高亮不改变勾选。', { 底色: 'soft', 文字: 'on-soft' }],
      ['selected', '已选', '用右侧 14px 对勾和中等字重标明当前值，背景留给高亮。', { 底色: 'surface', 文字: 'ink', 对勾: 'on-soft' }],
      ['disabled', '禁用选项', '方向键跳过，点击不执行操作，菜单保持打开。', { 底色: 'surface', 文字: 'ink-3' }],
      ['danger', '危险操作', '放在 1px 分隔线下方，只强调文字和图标。', { 底色: 'surface', 文字: 'danger-fg' }],
      ['dangerHover', '危险高亮', '用浅红底保留风险提示。不可撤销的操作还需确认。', { 底色: 'danger-bg', 文字: 'danger-fg' }],
      ['error', '未通过校验', '必选项未填写时显示错误线，展开后保留。', { ...empty, 描边: 'danger-fg' }],
      ['locked', '禁用触发器', '整个字段不可用时禁止展开，保留已选内容。', { 底色: 'fill', 文字: 'ink-3', 描边: 'field-edge' }],
    ],
  },
  {
    kind: 'switch', title: '开关', initial: 'on',
    metrics: '轨道 32 × 20px · 滑块 16px · 内距 2px · 标签间距 10px',
    samples: [
      ['off', '关闭', '滑块靠左，使用中性轨道。点击标签和开关都能切换。', off],
      ['offHover', '关闭悬停', '加深轨道，滑块保持在左侧。', { ...off, 轨道: 'track-hover' }],
      ['on', '开启', '滑块向右移动 12px，立即生效。颜色和位置同时说明开关状态。', on],
      ['onHover', '开启悬停', '使用主色悬停值，滑块颜色不变。', { ...on, 轨道: 'primary-hover' }],
      ['down', '按下', '滑块向内伸长 5px，松开后再切换。', { ...on, 轨道: 'primary-pressed' }],
      ['focus', '键盘聚焦', '焦点环沿轨道外沿绘制，间隔 2px。按空格切换。', { ...on, 焦点环: 'focus' }],
      ['disabled', '关闭禁用', '整行以 50% 不透明度显示，取消按压反馈。', off],
      ['locked', '开启禁用', '保留滑块位置，整行以 50% 不透明度显示。', on],
    ],
  },
  {
    kind: 'checkbox', title: '复选框', initial: 'mixed',
    metrics: '方框 16px · 描边 1px · 勾线 2px · 标签间距 8px',
    samples: [
      ['idle', '未选', '保留清晰边界，标签和方框共用点击区域。', { 底色: 'surface', 描边: 'check-edge' }],
      ['hover', '悬停', '浅色填充提示可选，尚未提交前不显示勾号。', { 底色: 'selected', 描边: 'primary' }],
      ['down', '按下', '轻缩至 90%，布局不移动。减少动态效果时取消缩放。', { ...tick, 填充: 'primary-pressed' }],
      ['checked', '已选', '使用 2px 对勾，按空格取消选择。', tick],
      ['mixed', '部分选中', '子项只选了一部分时显示 10 × 2px 横线。点击父项全选，再点清空。', tick],
      ['focus', '键盘聚焦', '外环与方框相隔 2px，Tab 移动时保持原选择。', { ...tick, 焦点环: 'focus' }],
      ['error', '校验错误', '用错误色描边，并在选项附近给出补选提示。', { 底色: 'surface', 描边: 'danger-fg' }],
      ['disabled', '禁用', '保留勾选结果，整体不透明度降至 50%，不响应标签点击。', tick],
    ],
  },
  {
    kind: 'sidebar', title: '左侧菜单', initial: 'current',
    metrics: '行高 ≥ {nav}px · 左右 10px · 图标 16px · 间距 10px',
    samples: [
      ['idle', '默认', '使用中性底色，图标比正文轻一级。', nav],
      ['hover', '悬停', '仅当前行加深背景，移出后恢复，不抢占当前页标记。', { ...nav, 底色: 'nav-hover', 文字: 'ink' }],
      ['down', '按下', '加深底色，确认跳转后再点亮图标。', { ...nav, 底色: 'nav-down', 文字: 'ink' }],
      ['current', '当前页', '保留持续底色，主色图标配中等字重。每组只标记一个当前页。', current],
      ['focus', '键盘聚焦', '焦点环向内收 2px，避免被侧栏滚动边缘裁切。回车进入目标页。', { ...nav, 焦点环: 'focus' }],
      ['disabled', '禁用', '不透明度降至 60%，禁用导航和悬停反馈。', nav],
      ['closed', '分组收起', '箭头朝右，子项退出 Tab 顺序。', { 底色: 'nav', 文字: 'ink-3' }],
      ['expanded', '分组展开', '箭头朝下。再次展开后保留上一次选择。', { 底色: 'nav', 文字: 'ink-3' }],
    ],
  },
]

export function metricsFor(spec: ControlSpec, { h, px }: { h: number; px: number }, scale = 100) {
  const size = (n: number) => String(Math.round(n * scale / 100 * 10) / 10)
  const metrics = spec.metrics.replace('{field}', String(h + 4)).replace('{nav}', String(h + 2)).replace('{px}', String(px))
  if (spec.kind === 'switch') return metrics.replace(/\d+/g, (n) => size(+n))
  if (spec.kind === 'checkbox') return metrics.replace('16px', size(16) + 'px')
  return metrics
}
