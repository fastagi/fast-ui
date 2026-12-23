import { useState } from 'react'
import { TimePicker } from '@/components/affectui/time-picker-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [run, setRun] = useState<string | null>('09:30')
  const [deploy, setDeploy] = useState<string | null>('18:30')
  const late = deploy !== null && deploy >= '18:00'
  return (
    <div className="grid w-[460px] max-w-full gap-x-6 gap-y-5 sm:grid-cols-2">
      <TimePicker label="每日运行时间" locale="zh-CN" value={run} onChange={setRun} hint="也可以直接输入，例如 930" />
      <TimePicker
        label="部署时间"
        locale="zh-CN"
        step={30}
        value={deploy}
        onChange={setDeploy}
        hint="有人值守，可以部署"
        error={late ? '18:00 以后没有人值守' : undefined}
      />
      <TimePicker label="审查提醒" locale="zh-CN" min="09:00" max="12:00" step={10} hint="只能选 9:00 到 12:00" />
      <TimePicker label="发送日报" locale="zh-CN" hourCycle={12} defaultValue="17:45" hint="12 小时制" />
      <TimePicker size="sm" locale="zh-CN" aria-label="开始时间" defaultValue="22:00" />
      <TimePicker size="lg" locale="zh-CN" aria-label="结束时间" defaultValue="07:00" disabled />
    </div>
  )
}

export default defineOriginal({
  slug: 'time-picker',
  name: 'TimePicker',
  title: '时间选择器',
  summary: '输入或从列表里选择一天中的某个时间，支持 12 和 24 小时制以及可选范围。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { TimePicker } from '@/components/affectui/time-picker-clean'

export function Example() {
  const [time, setTime] = useState<string | null>('09:30')

  return (
    <div style={{ width: 220, maxWidth: '100%' }}>
      <TimePicker
        label="每日运行时间"
        locale="zh-CN"
        value={time}
        onChange={setTime}
        step={15}
        min="08:00"
        max="20:00"
        hint="也可以直接输入，例如 930"
      />
    </div>
  )
}`,
})
