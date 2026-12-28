import { publicPath } from '../mount'
import { Download } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { attrs, defineDoc, jsxText } from '../doc'

function SaveDemo(props: { variant: 'primary' | 'soft' | 'secondary' | 'ghost' | 'danger'; size: 'md' | 'sm'; label: string; loading: boolean; disabled: boolean }) {
  const [busy, setBusy] = useState(false)
  const { label, loading, ...rest } = props
  return (
    <Button {...rest} loading={loading || busy} onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 1200) }}>
      {label}
    </Button>
  )
}

export default defineDoc({
  slug: 'button',
  source: 'button',
  summary: '一屏只有一个主操作，其余按钮都让开。',
  restartOn: [],
  controls: {
    variant: { type: 'select', label: '样式', default: 'primary', options: [{ value: 'primary', label: '主操作' }, { value: 'soft', label: '浅色强调' }, { value: 'secondary', label: '次要' }, { value: 'ghost', label: '文字' }, { value: 'danger', label: '危险' }] },
    size: { type: 'select', label: '大小', default: 'md', options: [{ value: 'md', label: '标准' }, { value: 'sm', label: '紧凑' }] },
    label: { type: 'text', label: '文字', default: '保存设置' },
    loading: { type: 'boolean', label: '加载中', default: false },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: (v) => <SaveDemo {...v} />,
  code: ({ label, ...v }) => `import { Button } from '@/components/fastui/button'

export function Example() {
  return (
    <Button${attrs(v, { variant: 'primary', size: 'md', loading: false, disabled: false }, 4)}>
      ${jsxText(label)}
    </Button>
  )
}`,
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
