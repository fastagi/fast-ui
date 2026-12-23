import { useState } from 'react'
import { DatePicker } from '@/components/affectui/date-picker-clean'
import { defineOriginal } from '../originals'

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6
const inDays = (n: number) => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

function Demo() {
  const [launch, setLaunch] = useState<Date | null>(null)
  const [due, setDue] = useState<Date | null>(null)
  return (
    <div className="grid w-[500px] max-w-full items-start gap-x-4 gap-y-5 sm:grid-cols-2">
      <DatePicker locale="zh-CN" label="上线日期" placeholder="选择日期" value={launch} onChange={setLaunch} min={new Date()} isDateDisabled={weekend} hint="周末不安排上线" />
      <DatePicker locale="zh-CN" label="任务截止" placeholder="选择日期" value={due} onChange={setDue} min={new Date()} error={due ? undefined : '请选择截止日期'} required />
      <DatePicker locale="zh-CN" label="下次审查" defaultValue={inDays(3)} min={new Date()} max={inDays(30)} hint="只能选未来 30 天内" />
      <DatePicker locale="zh-CN" label="创建日期" defaultValue={inDays(-14)} disabled hint="创建后不能修改" />
      <DatePicker locale="zh-CN" size="sm" aria-label="开始日期" defaultValue={inDays(0)} />
      <DatePicker locale="zh-CN" size="lg" aria-label="结束日期" placeholder="选择结束日期" />
    </div>
  )
}

export default defineOriginal({
  slug: 'date-picker',
  name: 'DatePicker',
  title: '日期选择',
  summary: '点输入框打开月历选一天，可以限定范围或排除某些日子，全程都能用键盘操作。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { DatePicker } from '@/components/affectui/date-picker-clean'

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6

export function Example() {
  const [day, setDay] = useState<Date | null>(null)

  return (
    <div style={{ width: 260 }}>
      <DatePicker
        locale="zh-CN"
        label="上线日期"
        placeholder="选择日期"
        value={day}
        onChange={setDay}
        min={new Date()}
        isDateDisabled={weekend}
        hint="周末不安排上线"
        name="launch"
      />
    </div>
  )
}`,
})
