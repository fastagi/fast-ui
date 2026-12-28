import { CirclePause, CirclePlay, Ellipsis, Pencil, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Menu } from '@/components/fastui/menu'
import { defineDoc } from '../doc'

function TaskDemo({ shortcuts, danger, align }: { shortcuts: boolean; danger: boolean; align: 'start' | 'center' | 'end' }) {
  const [last, setLast] = useState('还没选')
  const [paused, setPaused] = useState(false)
  return (
    <div className="flex items-center gap-3 text-[13px]">
      <Menu
        align={align}
        trigger={<Button variant="secondary">任务操作</Button>}
        items={[
          { label: '重命名', icon: <Pencil />, shortcut: shortcuts ? 'F2' : undefined, onSelect: () => setLast('选了重命名') },
          { label: '换个员工', icon: <UserRound />, onSelect: () => setLast('选了换个员工') },
          { label: paused ? '继续' : '暂停', icon: paused ? <CirclePlay /> : <CirclePause />, shortcut: shortcuts ? 'P' : undefined, onSelect: () => { setPaused(!paused); setLast(paused ? '任务继续了' : '任务已暂停') } },
          ...(danger ? [{ label: '终止', icon: <X />, danger: true, onSelect: () => setLast('任务已终止') }] : []),
        ]}
      />
      <span role="status">{last}</span>
    </div>
  )
}

export default defineDoc({
  slug: 'menu',
  source: 'menu',
  summary: '把不常用的操作收起来，危险的放最后单独隔开。',
  restartOn: [],
  controls: {
    shortcuts: { type: 'boolean', label: '快捷键提示', default: true },
    danger: { type: 'boolean', label: '危险操作', default: true },
    align: { type: 'select', label: '对齐', default: 'start', options: [{ value: 'start', label: '左边' }, { value: 'center', label: '中间' }, { value: 'end', label: '右边' }] },
  },
  render: (v) => <TaskDemo {...v} />,
  code: ({ shortcuts, danger, align }) => `import { CirclePause, Pencil, UserRound${danger ? ', X' : ''} } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Menu } from '@/components/fastui/menu'

interface TaskMenuProps {
  onRename: () => void
  onReassign: () => void
  onPause: () => void${danger ? '\n  onStop: () => void' : ''}
}

export function TaskMenu({ onRename, onReassign, onPause${danger ? ', onStop' : ''} }: TaskMenuProps) {
  return (
    <Menu${align === 'start' ? '' : `\n      align="${align}"`}
      trigger={<Button variant="secondary">任务操作</Button>}
      items={[
        { label: '重命名', icon: <Pencil />,${shortcuts ? " shortcut: 'F2'," : ''} onSelect: onRename },
        { label: '换个员工', icon: <UserRound />, onSelect: onReassign },
        { label: '暂停', icon: <CirclePause />,${shortcuts ? " shortcut: 'P'," : ''} onSelect: onPause },${danger ? "\n        { label: '终止', icon: <X />, danger: true, onSelect: onStop }," : ''}
      ]}
    />
  )
}`,
  thumb: () => (
    <div className="w-[210px] rounded-[calc(var(--fu-r-control)+4px)] [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] p-1.5 text-[13px] [&_svg]:size-4">
      <div className="flex h-7 items-center gap-2.5 rounded-[var(--fu-r-control)] bg-[var(--fu-soft)] text-[var(--fu-on-soft)] px-3"><Pencil aria-hidden />重命名<span className="ml-auto font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">F2</span></div>
      <div className="flex h-7 items-center gap-2.5 px-3"><UserRound aria-hidden />换个员工</div>
      <div className="my-1.5 h-px bg-[var(--fu-line)]" />
      <div className="flex h-7 items-center gap-2.5 px-3 text-[var(--fu-danger-fg)]"><X aria-hidden />终止</div>
    </div>
  ),
  examples: [{
    title: '只有图标的按钮',
    note: '按钮上没有字，要写 aria-label。',
    render: () => <Menu align="end" trigger={<Button size="icon" variant="ghost" aria-label="更多操作" icon={<Ellipsis aria-hidden className="size-4" />} />} items={[{ label: '复制链接', onSelect: () => {} }, { label: '归档', disabled: true, onSelect: () => {} }]} />,
    code: `import { Ellipsis } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Menu } from '@/components/fastui/menu'

export function RowMenu({ running, onCopyLink, onArchive }: { running: boolean; onCopyLink: () => void; onArchive: () => void }) {
  return (
    <Menu
      align="end"
      trigger={<Button size="icon" variant="ghost" aria-label="更多操作" icon={<Ellipsis aria-hidden className="size-4" />} />}
      items={[
        { label: '复制链接', onSelect: onCopyLink },
        { label: '归档', disabled: running, onSelect: onArchive },
      ]}
    />
  )
}`,
  }],
  api: [
    { component: 'Menu', props: [
      { name: 'trigger', type: 'ReactElement', description: '必填。打开菜单的按钮。' },
      { name: 'items', type: 'MenuItem[]', description: '必填。菜单项。' },
      { name: 'align', type: "'start' | 'center' | 'end'", default: "'start'", description: '和按钮哪一边对齐。靠屏幕右边时用 end。' },
      { name: 'className', type: 'string', description: '加在菜单面板上。' },
    ] },
    { component: 'MenuItem', props: [
      { name: 'label', type: 'ReactNode', description: '必填。动作名字。' },
      { name: 'onSelect', type: '() => void', description: '必填。菜单关上、焦点回到按钮之后才调用，可以放心打开弹窗。' },
      { name: 'icon', type: 'ReactNode', description: '前面的图标，自动缩放到 16。' },
      { name: 'shortcut', type: 'string', description: '只显示提示，按键要产品自己监听。' },
      { name: 'danger', type: 'boolean', description: '变红，并自动排到最后隔开。' },
      { name: 'disabled', type: 'boolean', description: '不能选。' },
    ] },
  ],
  whenToUse: ['一行或一张卡上有三个以上次要操作'],
  whenNot: ['最常用的那个操作，直接放按钮', '选一个值，用 Select', '在页面之间跳转，用导航'],
  keyboard: [{ keys: 'Enter / 空格 / ↓', action: '打开菜单' }, { keys: '↑ ↓', action: '上下移动' }, { keys: '打字', action: '跳到开头匹配的项' }, { keys: 'Esc', action: '关闭，焦点回到按钮' }],
  forAgents: ['终止、删除、撤销类操作必须标 danger', 'shortcut 只是文字，写了就要真的绑定那个键', '不能撤销的操作选中后要再开 Dialog', '图标按钮当 trigger 时必须有 aria-label'],
})
