import { CalendarClock, CircleHelp, GitBranch } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { Popover } from '@/components/affectui/popover-clean'
import { SegmentedControl } from '@/components/affectui/segmented-control-clean'
import { TextField } from '@/components/affectui/text-field-clean'
import { defineOriginal } from '../originals'

type Panel = 'schedule' | 'reason' | 'branch'

const times = [
  { value: '今晚 22:00', label: '今晚' },
  { value: '明早 09:00', label: '明早' },
  { value: '周五 15:00', label: '周五' },
]

function Demo() {
  const [open, setOpen] = useState<Panel | null>(null)
  const [time, setTime] = useState('今晚 22:00')
  const [scheduled, setScheduled] = useState('')
  const [branch, setBranch] = useState('fix/login-retry')
  const [draft, setDraft] = useState(branch)

  const toggle = (panel: Panel) => setOpen((current) => (current === panel ? null : panel))
  const close = (panel: Panel) => setOpen((current) => (current === panel ? null : current))
  const rename = (e: FormEvent) => {
    e.preventDefault()
    if (draft.trim()) setBranch(draft.trim())
    close('branch')
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="inline-flex">
        <Button icon={<CalendarClock />} aria-haspopup="dialog" aria-expanded={open === 'schedule'} onClick={() => toggle('schedule')}>
          {scheduled || '安排发布'}
        </Button>
        <Popover open={open === 'schedule'} onClose={() => close('schedule')} width={280} title="安排发布" description="到时间后，智能体会先跑一遍检查再上线。">
          <div className="flex flex-col gap-3">
            <SegmentedControl aria-label="发布时间" variant="tray" fullWidth value={time} onChange={setTime} options={times} />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => { setScheduled(''); close('schedule') }}>不安排</Button>
              <Button size="sm" onClick={() => { setScheduled(time); close('schedule') }}>确定</Button>
            </div>
          </div>
        </Popover>
      </span>

      <span className="inline-flex">
        <Button variant="secondary" icon={<GitBranch />} aria-haspopup="dialog" aria-expanded={open === 'branch'} onClick={() => { setDraft(branch); toggle('branch') }}>
          {branch}
        </Button>
        <Popover open={open === 'branch'} onClose={() => close('branch')} align="center" width={260} title="修改分支名">
          <form className="flex flex-col gap-3" onSubmit={rename}>
            <TextField aria-label="分支名" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="flex justify-end"><Button size="sm" type="submit">保存</Button></div>
          </form>
        </Popover>
      </span>

      <span className="inline-flex">
        <Button variant="ghost" icon={<CircleHelp />} aria-haspopup="dialog" aria-expanded={open === 'reason'} onClick={() => toggle('reason')}>为什么停下</Button>
        <Popover
          open={open === 'reason'}
          onClose={() => close('reason')}
          side="top"
          align="end"
          width={250}
          title="等你确认"
          description="这次改动会删除一张数据表。涉及删除数据的步骤，智能体不会自己执行。"
        />
      </span>
    </div>
  )
}

export default defineOriginal({
  slug: 'popover',
  name: 'Popover',
  title: '浮层卡片',
  summary: '贴着按钮弹出的小卡片，可以放说明或短表单，点外面或按 Esc 就关闭。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Popover } from '@/components/affectui/popover-clean'

export function Example() {
  const [open, setOpen] = useState(false)
  return (
    // 浮层会贴着父元素，所以把按钮和它放进同一个元素
    <span style={{ display: 'inline-flex' }}>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        安排发布
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        width={280}
        title="安排发布"
        description="到时间后，智能体会先跑一遍检查再上线。"
      >
        <button type="button" onClick={() => setOpen(false)}>今晚 22:00 发布</button>
      </Popover>
    </span>
  )
}`,
})
