'use client'

import { useState } from 'react'
import { TimePicker } from '@/components/kit/time-picker-clean'

export function TimePickerExample() {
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
