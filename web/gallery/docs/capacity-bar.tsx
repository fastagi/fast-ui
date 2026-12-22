import { CapacityBar } from '@/components/fastui/capacity-bar'
import { Card } from '@/components/fastui/card'
import { attrs, defineDoc } from '../doc'

const machines = [{ name: 'studio-mbp', used: 1, capacity: 4 }, { name: 'studio-mini', used: 0, capacity: 4 }, { name: 'build-mac', used: 4, capacity: 4 }]
const Machines = () => <Card className="flex w-full max-w-[400px] flex-col gap-4 py-5">{machines.map((m) => <CapacityBar key={m.name} label={m.name} used={m.used} capacity={m.capacity} />)}</Card>

export default defineDoc({
  slug: 'capacity-bar',
  source: 'capacity-bar',
  summary: '一格一个任务，数一数空格就知道还能派几个。',
  controls: {
    label: { type: 'text', label: '名字', default: 'studio-mbp' },
    used: { type: 'number', label: '正在跑', default: 1, min: 0, max: 60 },
    capacity: { type: 'number', label: '最多同时跑', default: 4, min: 0, max: 60 },
  },
  render: (v) => <Card className="w-full max-w-[400px] py-5"><CapacityBar {...v} /></Card>,
  code: (v) => `import { CapacityBar } from '@/components/fastui/capacity-bar'

export function Example() {
  return <CapacityBar${attrs(v)} />
}`,
  thumb: Machines,
  examples: [
    {
      title: '几台设备放在一起比',
      render: Machines,
      code: `import { CapacityBar } from '@/components/fastui/capacity-bar'
import { Card } from '@/components/fastui/card'

const machines = [
  { name: 'studio-mbp', used: 1, capacity: 4 },
  { name: 'studio-mini', used: 0, capacity: 4 },
  { name: 'build-mac', used: 4, capacity: 4 },
]

export function Machines() {
  return (
    <Card className="flex max-w-[400px] flex-col gap-4 py-5">
      {machines.map((m) => (
        <CapacityBar key={m.name} label={m.name} used={m.used} capacity={m.capacity} />
      ))}
    </Card>
  )
}`,
    },
    {
      title: '超出和很多格',
      note: '调低上限后，正在跑的任务可能比格子多，多出来的会单独标出来。超过 40 格时一格代表几个任务，数字始终准确。',
      render: () => <Card className="flex w-full max-w-[400px] flex-col gap-4 py-5"><CapacityBar label="build-mac" used={6} capacity={4} /><CapacityBar label="linux-pool" used={23} capacity={32} /></Card>,
      code: `import { CapacityBar } from '@/components/fastui/capacity-bar'

export function Pools() {
  return (
    <div className="flex max-w-[400px] flex-col gap-4">
      <CapacityBar label="build-mac" used={6} capacity={4} />
      <CapacityBar label="linux-pool" used={23} capacity={32} />
    </div>
  )
}`,
    },
  ],
  api: [
    { component: 'CapacityBar', props: [
      { name: 'used', type: 'number', description: '正在跑的任务数，可以大于 capacity。' },
      { name: 'capacity', type: 'number', description: '最多同时跑几个。0 表示不接任务。' },
      { name: 'label', type: 'ReactNode', description: '格子前面的名字，太长会截断。' },
    ] },
    { component: 'CapacitySlots', props: [
      { name: 'used', type: 'number', description: '同上。' },
      { name: 'capacity', type: 'number', description: '同上。这个组件只画格子，读屏会跳过，数字要自己写在旁边。' },
    ] },
  ],
  whenToUse: ['派任务前看谁还有空位', '几台设备或几个员工放在一起比'],
  whenNot: ['表示一个任务做到哪了，用 RunTimeline', '表示 CPU、内存这类百分比', '表示上下文还剩多少，用 ContextMeter'],
  forAgents: ['used 和 capacity 传任务个数，不要换算成百分比', '不要把 used 截到 capacity，超出时组件会自己提示', '排队中的任务不算进 used', '上下各行要对齐时，每行都传 label'],
})
