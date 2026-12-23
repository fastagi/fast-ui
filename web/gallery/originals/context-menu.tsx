import { Copy, FilePlus, FileText, FolderInput, Pin, Rocket, ScanSearch, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/affectui/badge-clean'
import { ContextMenu, type ContextMenuItem } from '@/components/affectui/context-menu-clean'
import { defineOriginal } from '../originals'

interface Task { id: number; name: string; group: string; pinned: boolean }

const groups = ['待处理', '进行中', '已完成']

function Demo() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, name: '升级登录接口', group: '进行中', pinned: true },
    { id: 2, name: '补齐支付模块测试', group: '待处理', pinned: false },
    { id: 3, name: '清理过期的功能开关', group: '待处理', pinned: false },
    { id: 4, name: '修复首页加载缓慢', group: '已完成', pinned: false },
  ])
  const [active, setActive] = useState<string>()
  const [note, setNote] = useState('在任务或空白处点右键，触屏上长按')

  const add = (name: string, group = '待处理') => setTasks((list) => [...list, { id: Math.max(0, ...list.map((t) => t.id)) + 1, name, group, pinned: false }])
  const patch = (id: number, next: Partial<Task>) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...next } : t)))

  const items = (target: HTMLElement): ContextMenuItem[] => {
    const id = Number(target.closest<HTMLElement>('[data-task]')?.dataset.task)
    const task = tasks.find((t) => t.id === id)
    if (!task) return [{ label: '新建任务', icon: <FilePlus />, shortcut: '⌘N', onSelect: () => { add('新任务'); setNote('已新建任务') } }]
    return [
      { label: '开始审查', description: '交给审查智能体', icon: <ScanSearch />, onSelect: () => { patch(id, { group: '进行中' }); setNote(`正在审查「${task.name}」`) } },
      { label: '部署', icon: <Rocket />, disabled: task.group !== '已完成', onSelect: () => setNote(`正在部署「${task.name}」`) },
      { label: '复制一份', icon: <Copy />, shortcut: '⌘D', divider: true, onSelect: () => { add(`${task.name} 副本`, task.group); setNote(`已复制「${task.name}」`) } },
      { label: '移动到', icon: <FolderInput />, submenu: groups.map((group) => ({ label: group, checked: task.group === group, onSelect: () => { patch(id, { group }); setNote(`已移到${group}`) } })) },
      { label: '置顶', icon: <Pin />, type: 'checkbox', checked: task.pinned, keepOpen: true, onSelect: () => patch(id, { pinned: !task.pinned }) },
      { label: '删除任务', icon: <Trash2 />, shortcut: '⌫', danger: true, divider: true, onSelect: () => { setTasks((list) => list.filter((t) => t.id !== id)); setNote(`已删除「${task.name}」`) } },
    ]
  }

  return (
    <div className="flex w-[380px] max-w-full flex-col gap-3 text-[13px] leading-5">
      <ContextMenu
        aria-label="任务操作"
        items={items}
        onOpenChange={(open, target) => setActive(open ? target?.closest<HTMLElement>('[data-task]')?.dataset.task : undefined)}
      >
        <div className="flex min-h-[232px] flex-col gap-0.5 rounded-[10px] border border-dashed border-[var(--fu-line)] p-1.5">
          {tasks.map((t) => (
            <button
              key={t.id}
              type="button"
              data-task={t.id}
              className={`flex h-9 w-full shrink-0 items-center gap-2 rounded-md px-2 text-left hover:bg-[var(--fu-fill)] ${active === String(t.id) ? 'bg-[var(--fu-fill)]' : ''}`}
            >
              <FileText aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-3)]" />
              <span className="min-w-0 flex-1 truncate">{t.name}</span>
              {t.pinned && <Pin aria-label="已置顶" className="size-3.5 shrink-0 text-[var(--fu-ink-3)]" />}
              <Badge tone={t.group === '进行中' ? 'info' : t.group === '已完成' ? 'success' : 'neutral'}>{t.group}</Badge>
            </button>
          ))}
        </div>
      </ContextMenu>
      <p role="status" className="m-0 text-center text-[var(--fu-ink-2)]">{note}</p>
    </div>
  )
}

export default defineOriginal({
  slug: 'context-menu',
  name: 'ContextMenu',
  title: '右键菜单',
  summary: '在指针位置打开的菜单，触屏上长按，支持图标、快捷键提示、勾选、子菜单和红色危险项。',
  render: () => <Demo />,
  code: `import { Copy, Rocket, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ContextMenu } from '@/components/affectui/context-menu-clean'

export function Example() {
  const [message, setMessage] = useState('在这里点右键')

  return (
    <ContextMenu
      aria-label="任务操作"
      items={[
        { label: '部署', icon: <Rocket />, onSelect: () => setMessage('正在部署') },
        { label: '复制一份', icon: <Copy />, shortcut: '⌘D', onSelect: () => setMessage('已复制') },
        {
          label: '移动到',
          submenu: [
            { label: '进行中', checked: true, onSelect: () => setMessage('已移到进行中') },
            { label: '已完成', checked: false, onSelect: () => setMessage('已移到已完成') },
          ],
        },
        { label: '删除任务', icon: <Trash2 />, danger: true, divider: true, onSelect: () => setMessage('已删除') },
      ]}
    >
      <button type="button" style={{ width: 320, height: 120 }}>{message}</button>
    </ContextMenu>
  )
}`,
})
