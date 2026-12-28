import { Check, GitBranch, Plus, Rocket } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { Checkbox } from '@/components/fastui/choice'
import { Field, Input } from '@/components/fastui/field'
import { Progress } from '@/components/fastui/progress'
import { Select } from '@/components/fastui/select'
import { StatusBadge } from '@/components/fastui/status'
import { Avatar, AvatarGroup } from '@/components/kit/avatar-clean'
import { Switch } from '@/components/kit/switch-clean'
import { Button as KitButton } from '@/components/kit/button-clean'
import { SegmentedControl } from '@/components/kit/segmented-control-clean'
import { TextField } from '@/components/kit/text-field-clean'

const tasks = ['检查页面布局', '优化移动端导航', '验证深色模式', '发布预览版本']

export function Samples() {
  const [name, setName] = useState('优化工作台导航')
  const [agent, setAgent] = useState('前端助手')
  const [notify, setNotify] = useState(true)
  const [done, setDone] = useState(tasks.slice(0, 3))
  const [added, setAdded] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const list = [...tasks, ...added]
  const percent = Math.round(done.length / list.length * 100)
  return (
    <div className="theme-samples text-[length:var(--fu-text)]">
      <Card>
        <div className="mb-5 flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-[var(--fu-r-control)] bg-[var(--fu-soft)] text-[var(--fu-on-soft)]"><Rocket size={17} /></span>
          <h3 className="font-medium text-[length:var(--fu-text-title)]">新建任务</h3>
        </div>
        <form className="grid gap-4" onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim() || list.includes(name.trim())) return
          setAdded([...added, name.trim()])
          setNotice(`已添加到${agent}的任务列表${notify ? '，完成后通知' : ''}`)
          setName('')
        }}>
          <Field label="任务名称" error={list.includes(name.trim()) ? '任务已在列表中' : undefined}>
            <Input placeholder="输入任务名称" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="执行助手">
            <Select value={agent} onValueChange={setAgent} options={['前端助手', '测试助手', '审查助手'].map((label) => ({ value: label, label }))} />
          </Field>
          <div data-kit="switch" className="px-1.5">
            <Switch label="完成后通知我" placement="end" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
          </div>
          {notice && <span role="status" className="text-xs text-[var(--fu-ink-2)]">{notice}</span>}
          <div className="mt-1 flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setName('')}>清空</Button>
            <Button type="submit" disabled={!name.trim() || list.includes(name.trim())} icon={<Plus size={15} />}>添加任务</Button>
          </div>
        </form>
      </Card>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[length:var(--fu-text-title)] font-medium">迭代进度</h3>
          <StatusBadge tone={percent === 100 ? 'success' : 'running'}>{percent === 100 ? '已完成' : '进行中'}</StatusBadge>
        </div>
        <div className="mb-2 mt-5 flex items-baseline justify-between">
          <span className="text-[length:var(--fu-text-figure)] font-medium leading-8 tracking-tight tabular-nums">{percent}%</span>
          <span className="text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">{done.length} / {list.length} 项完成</span>
        </div>
        <Progress label="迭代进度" value={percent} />
        <div className="my-4 grid max-h-44 gap-1 overflow-y-auto p-1">
          {list.map((task) => (
            <label key={task} className="flex min-h-7 cursor-pointer items-center gap-2.5 break-all">
              <Checkbox checked={done.includes(task)} onChange={(e) => setDone(e.target.checked ? [...done, task] : done.filter((item) => item !== task))} />
              {task}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fu-line)] pt-3">
          <span className="flex items-center gap-1.5 text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]"><GitBranch size={14} />feature/nav</span>
          <div data-kit="avatar"><AvatarGroup size={24} aria-label="项目成员">{['小林', '阿青', '老周'].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup></div>
        </div>
      </Card>
      <Card className="col-span-full grid gap-4">
        <h3 className="font-medium text-[length:var(--fu-text-title)]">按钮与状态</h3>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button icon={<Check size={15} />} onClick={() => setDone(list)}>全部完成</Button>
          <Button variant="soft" onClick={() => setDone(tasks.slice(0, 3))}>恢复进度</Button>
          <Button variant="secondary" onClick={() => { setAdded([]); setDone([]); setNotice('') }}>重新开始</Button>
          <Button disabled>不可用</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone="neutral">已暂停</StatusBadge><StatusBadge tone="success">已完成</StatusBadge>
          <StatusBadge tone="attention">待确认</StatusBadge><StatusBadge tone="danger">失败</StatusBadge>
        </div>
      </Card>
    </div>
  )
}

export function KitSamples() {
  const [saved, setSaved] = useState(false)
  return (
    <Card className="mx-auto max-w-[440px]">
      <div data-kit="settings" className="grid gap-5 p-2" onChange={() => setSaved(false)}>
        <TextField label="项目名称" defaultValue="FastUI Studio" clearable />
        <SegmentedControl aria-label="项目视图" options={[{ value: 'list', label: '列表' }, { value: 'grid', label: '看板' }, { value: 'calendar', label: '日历' }]} />
        <Switch label="自动保存" placement="end" defaultChecked />
        <Switch label="接收每周汇总" placement="end" />
        <div><KitButton onClick={() => setSaved(true)}>{saved ? '已保存' : '保存设置'}</KitButton></div>
      </div>
    </Card>
  )
}
