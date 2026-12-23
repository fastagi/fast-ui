import { useState } from 'react'
import { DevicesPage, type PageAgent, type PageDevice } from '@/components/blocks/devices-page'
import { PairDevice } from '@/components/fastui/pair-device'
import type { ScheduleItem } from '@/components/fastui/schedule-list'
import { navigate } from '../router'
import type { Screen } from './index'
import { pageState, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const tomorrow = (hour: number) => { const day = new Date(); day.setDate(day.getDate() + 1); day.setHours(hour, 0, 0, 0); return day }

const startDevices = (): PageDevice[] => [
  { id: 'mbp', name: 'studio-mbp', status: 'busy', task: '正在补刷新后的测试', used: 2, capacity: 4 },
  { id: 'mini', name: 'studio-mini', status: 'online', used: 0, capacity: 4 },
  { id: 'build', name: 'build-mac-02', status: 'stale', lastSeen: Date.now() - 6 * 60_000, affectedTasks: 1, used: 1, capacity: 4 },
]
const agents: PageAgent[] = [
  { id: 'fe', name: '前端员工', role: '改界面', status: 'waiting', task: '空内容不能提交', used: 2, capacity: 4 },
  { id: 'be', name: '后端员工', role: '写接口', status: 'waiting', task: '计费接口迁移', used: 1, capacity: 4 },
  { id: 'qa', name: '测试员工', role: '写测试、跑验收', status: 'working', task: '补刷新后的测试', used: 2, capacity: 4 },
  { id: 'pm', name: '产品员工', role: '理需求', status: 'waiting', task: '完成后的样子', used: 1, capacity: 4 },
]
const startSchedules = (): ScheduleItem[] => [
  { id: 'index', title: '重建帮助中心索引', schedule: '每周一 06:00', lastResult: 'succeeded', lastDetail: '上次用了 12 分钟', nextRunAt: tomorrow(6) },
  { id: 'deps', title: '每日依赖检查', schedule: '每天 02:00', lastResult: 'missed', nextRunAt: tomorrow(2) },
  { id: 'branch', title: '清理旧分支', schedule: '每周五 18:00', lastResult: 'none', paused: true, pausedBy: '王磊' },
]

const code = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('').replace(/^(...)/, '$1-')
function Pairing() {
  const [pair, setPair] = useState(() => ({ code: code(), expiresAt: Date.now() + 5 * 60_000 }))
  return <PairDevice status="waiting" {...pair} onRefresh={() => setPair({ code: code(), expiresAt: Date.now() + 5 * 60_000 })} />
}

function Content() {
  const { mode, decisions } = useDemo()
  const [devices, setDevices] = useState(startDevices)
  const [schedules, setSchedules] = useState(startSchedules)
  const change = (id: string, next: Partial<ScheduleItem>) => setSchedules((list) => list.map((item) => (item.id === id ? { ...item, ...next } : item)))
  // The stuck task moves to the free device, and the silent one keeps its warning.
  const fix = () => setDevices((list) => list.map((item) => (item.id === 'build' ? { ...item, affectedTasks: 0, used: 0 } : item.id === 'mini' ? { ...item, status: 'busy', task: '接手了每日依赖检查', used: 1 } : item)))
  return (
    <DevicesPage
      devices={mode === 'empty' ? [] : devices}
      agents={mode === 'empty' ? [] : agents.map((agent) => (agent.status !== 'waiting' || decisions.some((item) => item.agent === agent.name) ? agent : { ...agent, status: 'idle', task: undefined, used: 0 }))}
      schedules={mode === 'empty' ? [] : schedules}
      scheduleActions={{
        onRunNow: async (id) => { await wait(1200); change(id, { lastResult: 'succeeded', lastDetail: '刚刚补跑完' }) },
        onPause: async (id) => { await wait(400); change(id, { paused: true, pausedBy: '你' }) },
        onResume: async (id) => { await wait(400); change(id, { paused: false, pausedBy: undefined, nextRunAt: tomorrow(18) }) },
      }}
      onFixDevice={fix}
      onOpenAgent={() => navigate('/screens/workbench')}
      renderPairing={() => <Pairing />}
      {...pageState(mode)}
    />
  )
}

const Devices = () => <Stage slug="devices" block="devices-page"><Content /></Stage>

export default { slug: 'devices', title: '设备', order: 4, summary: '机器能不能干活，坏了影响谁，怎么修。', Component: Devices } satisfies Screen
