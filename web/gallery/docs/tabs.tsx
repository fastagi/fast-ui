import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Tabs } from '@/components/fastui/tabs'
import { defineDoc } from '../doc'

const texts = [['overview', '概览', '3 个任务进行中，1 个在等你。'], ['runs', '运行', '最近一次运行用了 6 分 12 秒。'], ['settings', '设置', '默认分支是 main，每次合并都问你。']] as const
const make = (count?: number) => texts.map(([value, label, content]) => ({ value, label, content, count: value === 'runs' ? count : undefined }))

function Jump() {
  const [tab, setTab] = useState('overview')
  return (
    <Tabs label="项目" className="max-w-[420px]" value={tab} onValueChange={setTab} items={[
      { value: 'overview', label: '概览', content: <Button variant="outline" onClick={() => setTab('runs')}>看最近一次运行</Button> },
      { value: 'runs', label: '运行', content: '最近一次运行用了 6 分 12 秒。' },
      { value: 'cost', label: '花费', disabled: true, content: '' },
    ]} />
  )
}

export default defineDoc({
  slug: 'tabs',
  source: 'tabs',
  summary: '同一件事的几个面，在原地切换着看。',
  controls: {
    defaultValue: { type: 'select', label: '一开始打开', default: 'overview', options: [{ value: 'overview', label: '概览' }, { value: 'runs', label: '运行' }, { value: 'settings', label: '设置' }] },
    count: { type: 'number', label: '运行的数量', default: 12, min: 0, max: 120 },
    fill: { type: 'boolean', label: '撑满整行', default: false },
  },
  render: ({ count, ...v }) => <Tabs label="项目" className="max-w-[420px]" items={make(count)} {...v} />,
  code: ({ defaultValue, count, fill }) => `import { Tabs } from '@/components/fastui/tabs'

const items = [
  { value: 'overview', label: '概览', content: '3 个任务进行中，1 个在等你。' },
  { value: 'runs', label: '运行', count: ${count}, content: '最近一次运行用了 6 分 12 秒。' },
  { value: 'settings', label: '设置', content: '默认分支是 main，每次合并都问你。' },
]

export function ProjectTabs() {
  return <Tabs label="项目" items={items}${defaultValue === 'overview' ? '' : ` defaultValue="${defaultValue}"`}${fill ? ' fill' : ''} />
}`,
  thumb: () => <Tabs label="项目" fill items={make()} className="max-w-[260px]" />,
  examples: [{
    title: '从内容里切过去',
    note: '需要自己切换时，用 value 和 onValueChange 控制。',
    render: () => <Jump />,
    code: `import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Tabs } from '@/components/fastui/tabs'

export function ProjectTabs() {
  const [tab, setTab] = useState('overview')
  const showRuns = () => setTab('runs')
  return (
    <Tabs
      label="项目"
      value={tab}
      onValueChange={setTab}
      items={[
        { value: 'overview', label: '概览', content: <Button variant="outline" onClick={showRuns}>看最近一次运行</Button> },
        { value: 'runs', label: '运行', content: '最近一次运行用了 6 分 12 秒。' },
        { value: 'cost', label: '花费', disabled: true, content: '' },
      ]}
    />
  )
}`,
  }],
  api: [
    { component: 'Tabs', props: [
      { name: 'items', type: 'TabItem[]', description: '必填。每个标签和它的内容。' },
      { name: 'label', type: 'string', description: '必填。给读屏用，说明这一排是什么。' },
      { name: 'value', type: 'string', description: '当前打开的标签，由外面控制。' },
      { name: 'defaultValue', type: 'string', default: '第一个能点的', description: '一开始打开哪个。' },
      { name: 'onValueChange', type: '(value: string) => void', description: '切换时调用。' },
      { name: 'fill', type: 'boolean', default: 'false', description: '撑满整行，每个一样宽。' },
    ] },
    { component: 'TabItem', props: [
      { name: 'value', type: 'string', description: '必填。不能重复。' },
      { name: 'label', type: 'ReactNode', description: '必填。标签文字。' },
      { name: 'content', type: 'ReactNode', description: '必填。打开后显示的内容。' },
      { name: 'count', type: 'number', description: '文字后面的数量，超过 99 显示 99+。' },
      { name: 'disabled', type: 'boolean', description: '不能点。' },
    ] },
  ],
  whenToUse: ['同一个项目的概览、运行、设置', '两到五个并列的内容，一次只看一个'],
  whenNot: ['要同时对比的内容，并排放', '有先后顺序的步骤，用 RunTimeline', '跳到别的页面，用导航'],
  keyboard: [{ keys: '← →', action: '切到前一个或后一个' }, { keys: 'Home / End', action: '跳到第一个或最后一个' }, { keys: 'Tab', action: '从标签进到内容' }],
  forAgents: ['标签文字用两到四个字的名词', '切换后没打开的内容会卸载，要保留的输入请放到外层状态', '最多五个，再多就换导航', 'label 写这排标签属于什么，不写“标签页”'],
})
