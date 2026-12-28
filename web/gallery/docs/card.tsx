import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { StatusBadge } from '@/components/fastui/status'
import { attrs, defineDoc } from '../doc'

function SettingsDemo({ footer, ...v }: { title: string; description: string; selected: boolean; footer: boolean }) {
  const [paused, setPaused] = useState(false)
  const toggle = <Button variant="secondary" size={footer ? 'md' : 'sm'} onClick={() => setPaused(!paused)}>{paused ? '继续' : '暂停'}</Button>
  return (
    <Card {...v} className="w-full max-w-[420px]" action={footer ? <StatusBadge tone={paused ? 'neutral' : 'running'}>{paused ? '已暂停' : '运行中'}</StatusBadge> : toggle} footer={footer ? toggle : undefined}>
      <p className="m-0 text-[13px] leading-5">{paused ? '已暂停接收新任务，已有任务继续运行。' : '3 个任务进行中，1 个在等你。'}</p>
    </Card>
  )
}

const teams = [{ id: 'web', name: '网页小组', note: '2 位员工' }, { id: 'api', name: '接口小组', note: '3 位员工' }]
function PickDemo() {
  const [picked, setPicked] = useState('web')
  return <div className="grid w-full max-w-[420px] gap-3 sm:grid-cols-2">{teams.map((t) => <Card key={t.id} title={t.name} description={t.note} selected={picked === t.id} onSelect={() => setPicked(t.id)} />)}</div>
}

export default defineDoc({
  slug: 'card',
  source: 'card',
  summary: '把一件事的标题、状态和操作收在一起。',
  restartOn: [],
  controls: {
    title: { type: 'text', label: '标题', default: '交班便签' },
    description: { type: 'text', label: '说明', default: '王磊的项目，2 位员工' },
    selected: { type: 'boolean', label: '选中', default: false },
    footer: { type: 'boolean', label: '底部操作', default: true },
  },
  render: (v) => <SettingsDemo {...v} />,
  code: ({ footer, ...v }) => `import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'${footer ? "\nimport { StatusBadge } from '@/components/fastui/status'" : ''}

export function ProjectCard() {
  const [paused, setPaused] = useState(false)
  const togglePause = () => setPaused(!paused)

  return (
    <Card${attrs(v, { selected: false }, 4).trimEnd()}
      action={${footer ? "<StatusBadge tone={paused ? 'neutral' : 'running'}>{paused ? '已暂停' : '运行中'}</StatusBadge>" : "<Button variant=\"secondary\" size=\"sm\" onClick={togglePause}>{paused ? '继续' : '暂停'}</Button>"}}${footer ? `
      footer={<Button variant="secondary" onClick={togglePause}>{paused ? '继续' : '暂停'}</Button>}` : ''}
    >
      <p className="text-[13px]">{paused ? '已暂停接收新任务，已有任务继续运行。' : '3 个任务进行中，1 个在等你。'}</p>
    </Card>
  )
}`,
  thumb: () => <Card className="w-full max-w-[260px]" title="交班便签" description="2 位员工" action={<StatusBadge tone="running">运行中</StatusBadge>}><p className="m-0 text-[13px] leading-5">3 个任务进行中，1 个在等你。</p></Card>,
  examples: [{
    title: '点卡片来选',
    note: '悬停和选中只加深边框，不浮起来。整张卡都能点，键盘也能选。',
    render: () => <PickDemo />,
    code: `import { useState } from 'react'
import { Card } from '@/components/fastui/card'

const teams = [
  { id: 'web', name: '网页小组', note: '2 位员工' },
  { id: 'api', name: '接口小组', note: '3 位员工' },
]

export function TeamPicker() {
  const [picked, setPicked] = useState('web')
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {teams.map((team) => (
        <Card
          key={team.id}
          title={team.name}
          description={team.note}
          selected={picked === team.id}
          onSelect={() => setPicked(team.id)}
        />
      ))}
    </div>
  )
}`,
  }],
  api: [{ component: 'Card', props: [
    { name: 'title', type: 'ReactNode', description: '标题。' },
    { name: 'description', type: 'ReactNode', description: '标题下面一行小字。' },
    { name: 'action', type: 'ReactNode', description: '标题右边，放状态标签或一个小按钮。' },
    { name: 'footer', type: 'ReactNode', description: '底部的一排操作。' },
    { name: 'selected', type: 'boolean', default: 'false', description: '选中时边框加深。' },
    { name: 'onSelect', type: '() => void', description: '传了以后整张卡都能点，必须同时有 title。action 和 footer 里的按钮照常能点。' },
    { name: 'padded', type: 'boolean', default: 'true', description: '内容自带行或代码块时关掉，让它贴边。' },
    { name: 'children', type: 'ReactNode', description: '正文。' },
  ] }],
  whenToUse: ['一件事有标题、内容和操作，需要和别的事分开', '几张并排，让人选一张'],
  whenNot: ['卡片里再套卡片，用间距或一条线隔开', '一长串同类的东西，用列表行'],
  keyboard: [{ keys: 'Tab', action: '可选的卡片会停在标题上' }, { keys: 'Enter / 空格', action: '选中这张卡' }],
  forAgents: ['不要在 Card 里再放 Card', '可以点的卡片用 onSelect，不要在外层 div 上写 onClick', 'onSelect 必须配 title', '有 onSelect 时，按钮只放 action 或 footer，放在正文里会点不到', '不要加阴影来表示悬停'],
})
