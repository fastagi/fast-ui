'use client'

import { CalendarClock, CircleHelp, GitBranch } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/kit/button-clean'
import { Popover } from '@/components/kit/popover-clean'
import { SegmentedControl } from '@/components/kit/segmented-control-clean'
import { TextField } from '@/components/kit/text-field-clean'

type Panel = 'schedule' | 'reason' | 'branch'

const times = [
  { value: '今晚 22:00', label: '今晚' },
  { value: '明早 09:00', label: '明早' },
  { value: '周五 15:00', label: '周五' },
]

export function PopoverExample() {
  const scheduleButton = useRef<HTMLButtonElement>(null)
  const branchButton = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState<Panel | null>(null)
  const [time, setTime] = useState('今晚 22:00')
  const [scheduled, setScheduled] = useState('')
  const [branch, setBranch] = useState('fix/login-retry')
  const [draft, setDraft] = useState(branch)

  const toggle = (panel: Panel) => setOpen((current) => (current === panel ? null : panel))
  const close = (panel: Panel) => setOpen((current) => (current === panel ? null : current))
  const rename = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    setBranch(draft.trim())
    close('branch')
    branchButton.current?.focus()
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="inline-flex">
        <Button ref={scheduleButton} icon={<CalendarClock />} aria-haspopup="dialog" aria-expanded={open === 'schedule'} onClick={() => { setTime(scheduled || times[0].value); toggle('schedule') }}>
          {scheduled || '安排发布'}
        </Button>
        <Popover open={open === 'schedule'} onClose={() => close('schedule')} width={280} title="安排发布" description="到时间后，智能体会先跑一遍检查再上线。">
          <div className="flex flex-col gap-3">
            <SegmentedControl aria-label="发布时间" variant="tray" fullWidth value={time} onChange={setTime} options={times} />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => { setScheduled(''); close('schedule'); scheduleButton.current?.focus() }}>不安排</Button>
              <Button size="sm" onClick={() => { setScheduled(time); close('schedule'); scheduleButton.current?.focus() }}>确定</Button>
            </div>
          </div>
        </Popover>
      </span>

      <span className="inline-flex">
        <Button ref={branchButton} variant="secondary" icon={<GitBranch />} aria-haspopup="dialog" aria-expanded={open === 'branch'} onClick={() => { setDraft(branch); toggle('branch') }}>
          <span className="block max-w-[150px] truncate" title={branch}>{branch}</span>
        </Button>
        <Popover open={open === 'branch'} onClose={() => close('branch')} align="center" width={260} title="修改分支名">
          <form className="flex flex-col gap-3" onSubmit={rename}>
            <TextField aria-label="分支名" maxLength={32} error={!draft.trim() ? '请输入分支名' : undefined} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="flex justify-end"><Button size="sm" type="submit" disabled={!draft.trim()}>保存</Button></div>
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
