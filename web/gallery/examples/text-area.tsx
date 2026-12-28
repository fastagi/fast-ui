'use client'

import { useState } from 'react'
import { TextArea } from '@/components/kit/text-area-clean'

export function TextAreaExample() {
  const [text, setText] = useState('修复登录页在窄屏下按钮被遮住的问题。\n改完后运行一遍现有测试，并附上修改前后的截图。')
  const [saved, setSaved] = useState(false)
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(true)
  return (
    <div className="grid w-[420px] max-w-full gap-6">
      <TextArea
        label="任务说明"
        hint={saved ? '已保存' : '按 ⌘ 或 Ctrl 加回车保存'}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setSaved(false)
        }}
        maxLength={500}
        counter
        minRows={3}
        maxRows={8}
        expandable
        expandedRows={12}
        onSubmitShortcut={() => setSaved(true)}
      />
      <TextArea
        label="退回原因"
        hint="智能体会根据这里的内容重新修改"
        placeholder="说明哪里需要调整"
        minRows={2}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        onBlur={() => setTouched(true)}
        error={touched && !reason.trim() ? '请填写退回原因' : undefined}
      />
      <TextArea label="系统规则" hint="由管理员设置" minRows={2} disabled defaultValue="不要直接修改生产环境的配置。" />
    </div>
  )
}
