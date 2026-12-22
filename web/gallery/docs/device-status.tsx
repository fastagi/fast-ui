import { useEffect, useRef, useState } from 'react'
import { Card } from '@/components/fastui/card'
import { DeviceStatus, type DeviceState } from '@/components/fastui/device-status'
import { attrs, defineDoc } from '../doc'

const minutesAgo = (n: number) => new Date(Date.now() - n * 60_000)

function DeviceDemo({ status, name, minutes, affectedTasks }: { status: DeviceState; name: string; minutes: number; affectedTasks: number }) {
  const [lastSeen] = useState(() => minutesAgo(minutes))
  const [step, setStep] = useState<'start' | 'working' | 'done'>('start')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const act = () => {
    if (status === 'stale') return setStep('done')
    setStep('working')
    timer.current = setTimeout(() => setStep('done'), 1500)
  }
  const recovered = step === 'done' && status !== 'stale'
  const moved = step === 'done' && status === 'stale' && affectedTasks > 0
  return (
    <Card padded={false} className="w-full max-w-[560px] divide-y divide-[var(--fu-line)]">
      <DeviceStatus
        name={name}
        status={recovered ? 'online' : status}
        lastSeen={lastSeen}
        task="正在修丢状态的问题"
        freeSlots={4}
        affectedTasks={step === 'done' ? 0 : affectedTasks}
        detail={step === 'working' ? (status === 'offline' ? '正在唤醒' : '正在重新配对') : undefined}
        onAction={step === 'start' ? act : undefined}
      />
      <DeviceStatus name="studio-mini" status={moved ? 'busy' : 'online'} task={`接手了 ${affectedTasks} 个任务`} freeSlots={4} />
    </Card>
  )
}

export default defineDoc({
  slug: 'device-status',
  source: 'device-status',
  summary: '这台机器能不能干活。出问题时先说影响，再给一个解决办法。',
  controls: {
    status: { type: 'select', label: '状态', default: 'stale', options: [{ value: 'online', label: '在线' }, { value: 'busy', label: '繁忙' }, { value: 'stale', label: '心跳过期' }, { value: 'offline', label: '离线' }, { value: 'revoked', label: '已撤销' }] },
    name: { type: 'text', label: '设备名', default: 'build-mac-02' },
    minutes: { type: 'number', label: '几分钟没响应', default: 6, min: 0, max: 3000 },
    affectedTasks: { type: 'number', label: '受影响的任务', default: 1, min: 0, max: 20 },
  },
  render: (v) => <DeviceDemo {...v} />,
  code: ({ status, name, minutes, affectedTasks }) => `import { Card } from '@/components/fastui/card'
import { DeviceStatus } from '@/components/fastui/device-status'

// 换成服务端记录的最后心跳时间
const lastSeen = new Date(Date.now() - ${minutes} * 60_000)

function fixDevice() {
  // 心跳过期：换设备。离线：说明怎么唤醒。已撤销：重新配对。
}

export function Example() {
  return (
    <Card padded={false}>
      <DeviceStatus
        ${attrs({ name }).trim()}
        status="${status}"
        lastSeen={lastSeen}
        task="正在修丢状态的问题"
        freeSlots={4}
        affectedTasks={${affectedTasks}}
        onAction={fixDevice}
      />
    </Card>
  )
}`,
  thumb: () => <Card padded={false} className="w-[250px] divide-y divide-[var(--fu-line)]"><DeviceStatus name="studio-mbp" status="busy" task="修丢状态" /><DeviceStatus name="studio-mini" status="online" /></Card>,
  examples: [
    {
      title: '设备列表',
      note: '几行放进一张卡片，中间用分隔线。',
      render: () => (
        <Card padded={false} className="w-full divide-y divide-[var(--fu-line)]">
          <DeviceStatus name="studio-mbp" status="busy" task="正在修丢状态的问题" />
          <DeviceStatus name="old-air" status="offline" lastSeen={minutesAgo(1500)} onAction={() => {}} />
          <DeviceStatus name="temp-runner" status="revoked" onAction={() => {}} />
        </Card>
      ),
      code: `import { Card } from '@/components/fastui/card'
import { DeviceStatus, type DeviceState } from '@/components/fastui/device-status'

const devices: { name: string; status: DeviceState; task?: string; lastSeen?: string }[] = [
  { name: 'studio-mbp', status: 'busy', task: '正在修丢状态的问题' },
  { name: 'old-air', status: 'offline', lastSeen: '2026-12-01T18:20:00+08:00' },
  { name: 'temp-runner', status: 'revoked' },
]

function fixDevice(name: string) {
  console.log('处理', name)
}

export function Devices() {
  return (
    <Card padded={false} className="divide-y divide-[var(--fu-line)]">
      {devices.map((device) => (
        <DeviceStatus key={device.name} {...device} onAction={() => fixDevice(device.name)} />
      ))}
    </Card>
  )
}`,
    },
  ],
  api: [{ component: 'DeviceStatus', props: [
    { name: 'name', type: 'string', description: '设备名。' },
    { name: 'status', type: "'online' | 'busy' | 'stale' | 'offline' | 'revoked'", description: '设备状态，由你的服务端判断。' },
    { name: 'lastSeen', type: 'Date | number | string', description: '最后一次心跳。心跳过期和离线时显示，会自己更新。' },
    { name: 'task', type: 'ReactNode', description: '繁忙时显示正在做什么。' },
    { name: 'freeSlots', type: 'number', description: '在线时显示还能接几个任务。' },
    { name: 'affectedTasks', type: 'number', default: '0', description: '被它卡住的任务数，不正常时显示。' },
    { name: 'onAction', type: '() => void', description: '不正常时的下一步。不传就没有按钮。' },
    { name: 'actionLabel', type: 'string', description: '换掉按钮文字。默认是换设备、怎么唤醒、重新配对。' },
    { name: 'detail', type: 'ReactNode', description: '换掉整行说明。' },
    { name: 'statusLabel', type: 'string', description: '换掉状态文字。' },
  ] }],
  whenToUse: ['列出能跑任务的电脑和服务器', '任务卡住时说明是哪台机器的问题'],
  whenNot: ['表示员工的状态，用 AgentCard', '只要一个小圆点，用 StatusDot'],
  keyboard: [{ keys: 'Tab', action: '移到下一步按钮' }, { keys: 'Enter / 空格', action: '执行下一步' }],
  forAgents: ['心跳超时但没确认关机用 stale，确认断开用 offline，授权被收回用 revoked', 'stale、offline、revoked 都要传 onAction', 'lastSeen 传原始时间，不要自己拼“6 分钟前”', '知道有几个任务被卡住就传 affectedTasks', '放进 Card 时用 padded={false}，不要每台设备一张卡'],
})
