import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Dialog } from '@/components/fastui/dialog'
import { Menu } from '@/components/fastui/menu'
import { attrs, defineDoc, jsxText } from '../doc'

const wait = () => new Promise<void>((done) => setTimeout(done, 900))

function DeleteDemo(v: { title: string; description: string; confirmLabel: string; cancelLabel: string }) {
  const [deleted, setDeleted] = useState(false)
  if (deleted) return <div role="status" className="flex items-center gap-3 text-[13px]">项目已删除<Button variant="secondary" size="sm" onClick={() => setDeleted(false)}>重来一遍</Button></div>
  return <Dialog {...v} trigger={<Button variant="danger">{v.confirmLabel}</Button>} onConfirm={async () => { await wait(); setDeleted(true) }} />
}
function FromMenu() {
  const [open, setOpen] = useState(false)
  const [tries, setTries] = useState(0)
  return (
    <>
      <Menu trigger={<Button variant="secondary">交班便签</Button>} items={[{ label: '删除项目', icon: <Trash2 />, danger: true, onSelect: () => setOpen(true) }]} />
      <Dialog open={open} onOpenChange={setOpen} title="删除“交班便签”？" description="3 次运行记录会一起删除，不能恢复。" confirmLabel="删除项目" errorText="网络断了，项目还在。再试一次。" onConfirm={async () => { await wait(); setTries(tries + 1); if (tries % 2 === 0) throw new Error('offline') }} />
    </>
  )
}

export default defineDoc({
  slug: 'dialog',
  source: 'dialog',
  summary: '只在事情不能撤销时，拦下来再问一次。',
  controls: {
    title: { type: 'text', label: '标题', default: '删除“交班便签”？' },
    description: { type: 'text', label: '说明', default: '3 次运行记录会一起删除，不能恢复。代码仓库不受影响。' },
    confirmLabel: { type: 'text', label: '确认按钮', default: '删除项目' },
    cancelLabel: { type: 'text', label: '取消按钮', default: '取消' },
  },
  render: (v) => <DeleteDemo {...v} />,
  code: (v) => `import { Button } from '@/components/fastui/button'
import { Dialog } from '@/components/fastui/dialog'

export function DeleteProject({ deleteProject }: { deleteProject: () => Promise<void> }) {
  return (
    <Dialog
      trigger={<Button variant="danger">${jsxText(v.confirmLabel)}</Button>}
      ${(['title', 'description', 'confirmLabel', 'cancelLabel'] as const).map((key) => attrs({ [key]: v[key] }, { cancelLabel: '取消' }).trim() || (key === 'cancelLabel' ? '' : `${key}=""`)).filter(Boolean).join('\n      ')}
      onConfirm={deleteProject}
    />
  )
}`,
  thumb: () => (
    <div className="w-full max-w-[260px] rounded-[var(--fu-r-panel)] [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] px-4 py-4">
      <div className="text-[13px] font-medium leading-5">删除“交班便签”？</div>
      <p className="m-0 mb-3 mt-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">3 次运行记录会一起删除，不能恢复。</p>
      <div className="flex justify-end gap-2"><Button size="sm" variant="secondary">取消</Button><Button size="sm" variant="danger" className="bg-[var(--fu-danger-fg)] text-[var(--fu-danger-bg)]">删除项目</Button></div>
    </div>
  ),
  examples: [{
    title: '从菜单打开，失败了不关',
    note: '第一次会失败，弹窗留着让人重试。关掉后焦点回到打开菜单的按钮。',
    render: () => <FromMenu />,
    code: `import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Dialog } from '@/components/fastui/dialog'
import { Menu } from '@/components/fastui/menu'

export function ProjectMenu({ deleteProject }: { deleteProject: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <>
      <Menu
        trigger={<Button variant="secondary">交班便签</Button>}
        items={[{ label: '删除项目', icon: <Trash2 />, danger: true, onSelect: () => setConfirming(true) }]}
      />
      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        title="删除“交班便签”？"
        description="3 次运行记录会一起删除，不能恢复。"
        confirmLabel="删除项目"
        errorText="网络断了，项目还在。再试一次。"
        onConfirm={deleteProject}
      />
    </>
  )
}`,
  }],
  api: [{ component: 'Dialog', props: [
    { name: 'title', type: 'ReactNode', description: '必填。问清是哪一个，例如：删除“交班便签”？' },
    { name: 'description', type: 'ReactNode', description: '必填。会丢什么，不会动什么。' },
    { name: 'confirmVariant', type: "'primary' | 'danger'", default: "'danger'", description: '权限请求可使用 primary，危险操作保留 danger。' },
    { name: 'fallbackFocus', type: 'RefObject<HTMLElement | null>', description: '受控弹窗关闭时，原按钮若已被移除，焦点回到这里。' },
    { name: 'confirmLabel', type: 'ReactNode', description: '必填。写动作本身，不写“确定”。' },
    { name: 'onConfirm', type: '() => void | Promise<unknown>', description: '必填。返回 Promise 时显示进度，成功才关，失败会留着。' },
    { name: 'cancelLabel', type: 'ReactNode', default: "'取消'", description: '取消按钮的文字。' },
    { name: 'errorText', type: 'ReactNode', default: "'没有成功，什么都没改。可以再试一次。'", description: 'onConfirm 失败时显示。' },
    { name: 'trigger', type: 'ReactElement', description: '打开弹窗的按钮。' },
    { name: 'open', type: 'boolean', description: '由外面控制开关，比如从菜单里打开。' },
    { name: 'onOpenChange', type: '(open: boolean) => void', description: '打开或关闭时调用。' },
    { name: 'children', type: 'ReactNode', description: '说明和按钮之间的额外内容。' },
    { name: 'className', type: 'string', description: '加在弹窗面板上。' },
  ] }],
  whenToUse: ['删除项目、撤销设备这类做了就回不来的事', '在连接应用前说明将授予的权限'],
  whenNot: ['能撤销的事，直接做，再用 Toast 给撤销', '普通表单或详情，放在页面里', '批准员工的请求，用 DecisionCard'],
  keyboard: [{ keys: 'Tab', action: '只在弹窗里切换' }, { keys: 'Esc', action: '取消，正在执行时不会关' }, { keys: 'Enter', action: '一开始焦点在取消上，不会误删' }],
  forAgents: ['能撤销的操作不要弹窗', 'confirmLabel 写具体动作，不写“确定”“是”', 'description 必须说明会丢什么', 'onConfirm 失败时要抛错，不要自己吞掉', '从 Menu 打开时用 open 和 onOpenChange，不要把 Dialog 塞进菜单项'],
})
