import { Example } from '../examples/agent-team'
import code from '../examples/agent-team.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'agent-team',
  name: 'AgentTeam',
  title: '组建团队',
  summary: '将一个任务拆分成设计、开发与测试三个角色。',
  thumb: (en, playing) => playing ? <Example en={en} /> : (
    <div className="grid justify-items-center gap-5">
      <span className="rounded-full bg-[var(--fu-surface)] px-4 py-2 text-sm shadow-sm">{en ? 'Review the release' : '检查交付页面'}</span>
      <div className="flex gap-5">{(en ? ['Design','Dev','QA'] : ['设计','开发','测试']).map((name, i) => (
        <span key={name} className="grid justify-items-center gap-2 text-xs"><span className="grid size-9 place-items-center rounded-full text-sm text-white" style={{ backgroundColor: ['#4b62ae','#317666','#965c3c'][i] }}>{'DEQ'[i]}</span>{name}</span>
      ))}</div>
    </div>
  ),
  render: (en) => <Example en={en} />,
  code,
})
