import { useState } from 'react'
import { TextArea } from '@/components/affectui/text-area-clean'
import { defineOriginal } from '../originals'

function Demo() {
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

export default defineOriginal({
  slug: 'text-area',
  name: 'TextArea',
  title: '多行输入框',
  summary: '填写多行文字，高度随内容增长，可以显示字数、展开更多空间，并用快捷键提交。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { TextArea } from '@/components/affectui/text-area-clean'

export function Example({ onSave }: { onSave?: (text: string) => void }) {
  const [text, setText] = useState('')

  return (
    <div style={{ width: 420, maxWidth: '100%' }}>
      <TextArea
        label="任务说明"
        hint="按 ⌘ 或 Ctrl 加回车保存"
        placeholder="写下希望智能体完成的事"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={500}
        counter
        minRows={3}
        maxRows={8}
        expandable
        onSubmitShortcut={onSave}
      />
    </div>
  )
}`,
})
