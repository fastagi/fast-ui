import { publicPath } from '../mount'
import { Download } from 'lucide-react'
import { ButtonSheet, buttonSheetCode } from '../ui/button-sheet'
import { Button } from '@/components/fastui/button'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'button',
  source: 'button',
  summary: '对照五种样式、六种交互状态，以及不同尺寸和图标组合。点击样式示例体验加载反馈。',
  controls: {},
  render: (_,locale) => <ButtonSheet en={locale==='en'} />,
  code: (v,locale) => buttonSheetCode(locale==='en','variants','label' in v && typeof v.label==='string'?v.label:undefined),
  examples: [
    { title: '权限选择', note: '浅色强调保留操作顺序，让权限说明保持醒目。', render: () => <div className="flex gap-2"><Button variant="soft">允许</Button><Button variant="secondary">拒绝</Button></div>, code: `import { Button } from '@/components/fastui/button'

export function Example() {
  return (
    <div className="flex gap-2">
      <Button variant="soft">允许</Button>
      <Button variant="secondary">拒绝</Button>
    </div>
  )
}` },
    { title: '带图标', render: () => <Button variant="secondary" icon={<Download aria-hidden className="size-4" />}>下载报告</Button>, code: `import { Download } from 'lucide-react'
import { Button } from '@/components/fastui/button'

export function Example() {
  return (
    <Button variant="secondary" icon={<Download aria-hidden className="size-4" />}>
      下载报告
    </Button>
  )
}` },
    { title: '用链接跳转', note: '跳转页面时用 asChild 套一个链接，别在按钮里写跳转。', render: () => <Button asChild variant="secondary"><a href={publicPath('/')}>看全部组件</a></Button>, code: `import { Button } from '@/components/fastui/button'

export function Example() {
  return (
    <Button asChild variant="secondary">
      <a href="/">看全部组件</a>
    </Button>
  )
}` },
  ],
  api: [{ component: 'Button', props: [
    { name: 'variant', type: "'primary' | 'soft' | 'secondary' | 'ghost' | 'danger'", default: "'primary'", description: '视觉分量。primary 只留给这一屏最重要的决定。' },
    { name: 'tone', type: "'success' | 'warning' | 'danger'", description: '动作含义。配合四种层级使用，原有 danger 样式固定为危险操作。' },
    { name: 'size', type: "'md' | 'sm' | 'icon'", default: "'md'", description: 'md 是标准高度，sm 矮 4 像素，数值随主题变。触屏上点击高度不低于 44。' },
    { name: 'icon', type: 'ReactNode', description: '放在文字前面。只有图标时要写 aria-label。' },
    { name: 'loading', type: 'boolean', default: 'false', description: '显示转圈，宽度不变，同时防止连点。' },
    { name: 'asChild', type: 'boolean', default: 'false', description: '把样式交给子元素，比如链接。' },
  ] }],
  whenToUse: ['提交、批准、启动这类会产生结果的动作', '卡片内的权限选择用 soft 和 secondary，页面级操作用 primary 和 secondary'],
  whenNot: ['只是跳转页面，用链接', '在一串列表行里每行都放 primary，整屏会变重'],
  keyboard: [{ keys: 'Enter / 空格', action: '触发按钮' }],
  forAgents: ['权限卡内的第一项用 soft，其他项用 secondary', '一个视图最多一个 variant="primary"', '页面右上角的“新建”类按钮用 secondary，不用 primary', '请求进行中传 loading，不要自己换文字或禁用', 'danger 只用于不能撤销的操作'],
})
