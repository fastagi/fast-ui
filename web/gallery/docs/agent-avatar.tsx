import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { attrs, defineDoc } from '../doc'

const team = ['前端员工', '后端员工', '测试员工', '产品员工']

export default defineDoc({
  slug: 'agent-avatar',
  source: 'agent-avatar',
  summary: '每个员工有自己的图案，看一眼就知道是谁。员工是方的，人是圆的。',
  controls: {
    name: { type: 'text', label: '名字', default: '前端员工' },
    kind: { type: 'select', label: '身份', default: 'agent', options: [{ value: 'agent', label: '员工' }, { value: 'person', label: '人' }] },
    size: { type: 'number', label: '大小', default: 64, min: 22, max: 96, step: 2 },
    initial: { type: 'text', label: '改用文字', default: '' },
  },
  render: ({ name, kind, size, initial }) => (
    <div className="flex flex-col items-center gap-8">
      <AgentAvatar name={name} kind={kind} size={size} initial={initial || undefined} />
      <div className="flex items-end gap-4">
        {[22, 28, 40].map((s) => <AgentAvatar key={s} name={name} kind={kind} size={s} initial={initial || undefined} />)}
      </div>
    </div>
  ),
  code: (v) => `import { AgentAvatar } from '@/components/fastui/agent-avatar'

export function Example() {
  return <AgentAvatar${attrs(v, { kind: 'agent', size: 28 })} />
}`,
  thumb: () => (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-3">{team.map((name) => <AgentAvatar key={name} name={name} size={44} />)}</div>
      <div className="flex gap-3"><AgentAvatar name="王磊" kind="person" size={32} /><AgentAvatar name="李敏" kind="person" size={32} /></div>
    </div>
  ),
  examples: [
    {
      title: '一队员工',
      note: '图案由名字算出来，刷新、换设备都不变。名字改了，图案也会跟着变。',
      render: () => <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[13px]">{team.map((name) => <li key={name} className="flex items-center gap-2.5"><AgentAvatar aria-hidden name={name} />{name}</li>)}</ul>,
      code: `import { AgentAvatar } from '@/components/fastui/agent-avatar'

const team = ['前端员工', '后端员工', '测试员工', '产品员工']

export function Team() {
  return (
    <ul className="flex flex-col gap-3 text-[13px]">
      {team.map((name) => (
        <li key={name} className="flex items-center gap-2.5">
          {/* 旁边已经写了名字，就不用再读一遍头像。 */}
          <AgentAvatar aria-hidden name={name} />
          {name}
        </li>
      ))}
    </ul>
  )
}`,
    },
    {
      title: '人和员工放在一起',
      render: () => <div className="flex items-center gap-3"><AgentAvatar name="王磊" kind="person" size={40} /><AgentAvatar name="前端员工" size={40} /></div>,
      code: `import { AgentAvatar } from '@/components/fastui/agent-avatar'

export function Pair() {
  return (
    <div className="flex items-center gap-3">
      <AgentAvatar name="王磊" kind="person" size={40} />
      <AgentAvatar name="前端员工" size={40} />
    </div>
  )
}`,
    },
  ],
  api: [{ component: 'AgentAvatar', props: [
    { name: 'name', type: 'string', description: '名字。读屏会念它，员工的图案也由它算出来。' },
    { name: 'kind', type: "'agent' | 'person'", default: "'agent'", description: '员工是圆角方形，人是圆形。' },
    { name: 'size', type: 'number', default: '28', description: '边长，单位 px。最小用到 22。' },
    { name: 'initial', type: 'string', description: '一到两个字，代替员工的图案。人默认用名字的第一个字。' },
    { name: 'src', type: 'string', description: '图片地址。加载失败会退回图案或文字。' },
  ] }],
  whenToUse: ['任务、消息、列表里要标出是谁在做', '人和员工会同时出现的地方'],
  whenNot: ['表示设备，用 DeviceStatus', '表示状态，头像不带状态点，用 StatusBadge 写清楚'],
  forAgents: ['name 传完整名字，别传缩写，否则同一个员工在不同页面图案会不一样', '真人一律 kind="person"', '旁边已经有名字时加 aria-hidden', '不要给不同员工配不同颜色，图案已经能区分', '默认不传 initial，只有产品已经有固定缩写时才传'],
})
