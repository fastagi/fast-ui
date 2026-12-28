import { useState } from 'react'
import { DevicesPage, type PageAgent, type PageDevice } from '@/components/blocks/devices-page'
import { PairDevice } from '@/components/fastui/pair-device'
import { openScreen } from '../router'
import { changeSchedule, pageState, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

const startDevices = (lastSeen: number): PageDevice[] => [
  { id: 'mbp', name: 'studio-mbp', status: 'busy', task: '正在补刷新后的测试', used: 2, capacity: 4 },
  { id: 'mini', name: 'studio-mini', status: 'online', used: 0, capacity: 4 },
  { id: 'build', name: 'build-mac-02', status: 'stale', lastSeen, affectedTasks: 1, used: 1, capacity: 4 },
]
const agents: PageAgent[] = [
  { id: 'fe', name: '前端员工', role: '改界面', status: 'waiting', task: '空内容不能提交', used: 2, capacity: 4 },
  { id: 'be', name: '后端员工', role: '写接口', status: 'waiting', task: '计费接口迁移', used: 1, capacity: 4 },
  { id: 'qa', name: '测试员工', role: '写测试、跑验收', status: 'working', task: '补刷新后的测试', used: 2, capacity: 4 },
  { id: 'pm', name: '产品员工', role: '理需求', status: 'waiting', task: '完成后的样子', used: 1, capacity: 4 },
]
const code = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('').replace(/^(...)/, '$1-')
function Pairing() {
  const [pair, setPair] = useState(() => ({ code: code(), expiresAt: Date.now() + 5 * 60_000 }))
  return <PairDevice status="waiting" {...pair} onRefresh={() => setPair({ code: code(), expiresAt: Date.now() + 5 * 60_000 })} />
}

function Content() {
  const { mode, decisions, tasks, schedules } = useDemo()
  const [lastSeen] = useState(() => Date.now() - 6 * 60_000)
  const [moving, setMoving] = useState(false)
  const [problem, setProblem] = useState('')
  const complete = schedules.some((item) => item.id === 'deps' && item.lastResult === 'succeeded')
  const devices = startDevices(lastSeen).map((device) => {
    if (device.id === 'build') {
      if (complete) return { ...device, affectedTasks: 0, used: 0 }
      if (moving) return { ...device, affectedTasks: 0, detail: '正在转交给 studio-mini' }
      if (problem) return { ...device, detail: problem }
    }
    if (device.id === 'mini' && complete) return { ...device, detail: '已完成每日依赖检查，可接 4 个任务' }
    return device
  })
  const fix = async () => {
    if (moving || complete) return
    setMoving(true)
    setProblem('')
    try { await changeSchedule('deps', 'run') }
    catch { setProblem('任务未转交，重新连接后再试') }
    finally { setMoving(false) }
  }
  return (
    <DevicesPage
      devices={mode === 'empty' ? [] : devices}
      agents={mode === 'empty' ? [] : agents.map((agent) => {
        if (agent.status !== 'waiting') return agent
        const pending = decisions.find((item) => item.agent === agent.name)
        return pending ? { ...agent, task: pending.task } : { ...agent, status: 'idle' as const, task: undefined, used: 0 }
      })}
      schedules={mode === 'empty' ? [] : schedules}
      scheduleActions={{
        onRunNow: moving ? undefined : (id) => changeSchedule(id, 'run'),
        onPause: moving ? undefined : (id) => changeSchedule(id, 'pause'),
        onResume: (id) => changeSchedule(id, 'resume'),
      }}
      onFixDevice={schedules.some((row) => row.id === 'deps' && row.paused) ? undefined : fix}
      onOpenAgent={(agent) => {
        const decision = decisions.find((item) => item.task === agent.task && item.agent === agent.name)
        if (decision) openScreen('inbox', decision.id)
        else openScreen('workbench', tasks.find((item) => item.title === agent.task && item.agent === agent.name)?.id)
      }}
      renderPairing={() => <Pairing />}
      {...pageState(mode)}
    />
  )
}

const Devices = () => <Stage slug="devices" block="devices-page"><Content /></Stage>

export default { Component: Devices }
