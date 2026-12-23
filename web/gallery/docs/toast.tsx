import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Toast, ToastProvider, useToast } from '@/components/fastui/toast'
import { defineDoc } from '../doc'

interface DemoProps { message: string; tone: 'neutral' | 'danger'; actionLabel: string; duration: number }

function ArchiveDemo({ message, tone, actionLabel, duration }: DemoProps) {
  const toast = useToast()
  const [status, setStatus] = useState('3 个任务在列表里')
  const run = () => {
    setStatus(tone === 'danger' ? '还没保存' : '3 个任务已归档')
    toast.show({ message, tone, duration, action: actionLabel ? { label: actionLabel, onClick: () => setStatus(tone === 'danger' ? '这次保存好了' : '3 个任务回到列表里') } : undefined })
  }
  return <div className="flex flex-col items-center gap-3 text-[13px]"><Button variant="outline" onClick={run}>{tone === 'danger' ? '保存设置' : '归档 3 个任务'}</Button><span>{status}</span></div>
}
function RetryButton() {
  const toast = useToast()
  const save = (attempt: number) => {
    if (attempt === 1) toast.show({ tone: 'danger', message: '没保存成功，网络断了', action: { label: '重试', onClick: () => save(2) } })
    else toast.show({ message: '设置已保存' })
  }
  return <Button variant="outline" onClick={() => save(1)}>保存设置</Button>
}

export default defineDoc({
  slug: 'toast',
  source: 'toast',
  summary: '事情做完了说一声，顺手给一次后悔的机会。',
  controls: {
    message: { type: 'text', label: '文字', default: '已归档 3 个任务' },
    tone: { type: 'select', label: '结果', default: 'neutral', options: [{ value: 'neutral', label: '做完了' }, { value: 'danger', label: '失败了' }] },
    actionLabel: { type: 'text', label: '按钮文字', default: '撤销' },
    duration: { type: 'number', label: '停留毫秒', default: 6000, min: 3000, max: 12000, step: 1000 },
  },
  render: (v) => <ToastProvider><ArchiveDemo {...v} /></ToastProvider>,
  code: ({ message, tone, actionLabel, duration }) => `import { Button } from '@/components/fastui/button'
import { ToastProvider, useToast } from '@/components/fastui/toast'

// 整个应用只放一个，包在根布局里。
export function App() {
  return (
    <ToastProvider>
      <ArchiveButton archive={() => console.log('archive')}${actionLabel ? " restore={() => console.log('restore')}" : ''} />
    </ToastProvider>
  )
}

function ArchiveButton({ archive${actionLabel ? ', restore' : ''} }: { archive: () => void${actionLabel ? '; restore: () => void' : ''} }) {
  const toast = useToast()
  const archiveTasks = () => {
    archive()
    toast.show({
      message: ${JSON.stringify(message)},${tone === 'neutral' ? '' : `\n      tone: '${tone}',`}${duration === 6000 ? '' : `\n      duration: ${duration},`}${actionLabel ? `\n      action: { label: ${JSON.stringify(actionLabel)}, onClick: restore },` : ''}
    })
  }
  return <Button variant="outline" onClick={archiveTasks}>归档 3 个任务</Button>
}`,
  thumb: () => (
    <div className="flex w-full max-w-[270px] flex-col gap-2">
      <Toast message="已归档 3 个任务" action={{ label: '撤销', onClick: () => {} }} />
      <Toast tone="danger" message="没保存成功" action={{ label: '重试', onClick: () => {} }} />
    </div>
  ),
  examples: [{
    title: '失败了给重试',
    note: '失败的不会自己消失，等人处理或关掉。',
    render: () => <ToastProvider><RetryButton /></ToastProvider>,
    code: `import { Button } from '@/components/fastui/button'
import { useToast } from '@/components/fastui/toast'

export function SaveButton({ saveSettings }: { saveSettings: () => Promise<void> }) {
  const toast = useToast()
  const save = async () => {
    try {
      await saveSettings()
      toast.show({ message: '设置已保存' })
    } catch {
      toast.show({ tone: 'danger', message: '没保存成功，网络断了', action: { label: '重试', onClick: save } })
    }
  }
  return <Button variant="outline" onClick={save}>保存设置</Button>
}`,
  }],
  api: [
    { component: 'ToastProvider', props: [
      { name: 'children', type: 'ReactNode', description: '必填。包住整个应用，只放一个。' },
      { name: 'label', type: 'string', default: "'通知，按 F8 跳到这里'", description: '通知区域的名字，给读屏用。' },
      { name: 'closeLabel', type: 'string', default: "'关闭'", description: '关闭按钮的名字。' },
    ] },
    { component: 'useToast()', props: [
      { name: 'show', type: '(options: ToastOptions) => number', description: '弹一条，返回编号。' },
      { name: 'dismiss', type: '(id: number) => void', description: '用编号提前收掉一条。' },
    ] },
    { component: 'ToastOptions', props: [
      { name: 'message', type: 'ReactNode', description: '必填。一句话说结果。' },
      { name: 'tone', type: "'neutral' | 'danger'", default: "'neutral'", description: 'danger 表示失败，不会自动消失。' },
      { name: 'action', type: '{ label: ReactNode; onClick: () => void }', description: '一个动作，点了就收起。做完的给撤销，失败的给重试。' },
      { name: 'duration', type: 'number', default: '6000', description: '停留多少毫秒。鼠标放上去或键盘选中时暂停。danger 不看它。' },
    ] },
    { component: 'Toast', props: [
      { name: 'message', type: 'ReactNode', description: '必填。只要这一条的样子、不要计时和播报时才单独用。' },
      { name: 'tone', type: "'neutral' | 'danger'", default: "'neutral'", description: '同上。' },
      { name: 'action', type: '{ label: ReactNode; onClick: () => void }', description: '同上。' },
      { name: 'onClose', type: '() => void', description: '传了才有关闭按钮。' },
      { name: 'closeLabel', type: 'string', default: "'关闭'", description: '关闭按钮的名字。' },
    ] },
  ],
  whenToUse: ['归档、移动、改名这类能撤销的操作做完以后', '后台保存失败，人已经在看别处了'],
  whenNot: ['需要人拍板的事，用 DecisionCard', '表单填错，写在 Field 下面', '删了回不来的事，先用 Dialog 问'],
  keyboard: [{ keys: 'F8', action: '跳到通知，计时会停住' }, { keys: 'Tab', action: '在撤销和关闭之间切换，处理完回到原来的位置' }],
  forAgents: ['ToastProvider 在根布局只放一个', '能撤销的操作必须给 action 撤销，而且真的能恢复', '失败用 tone="danger" 并给重试', '不要用它显示等你审批的事', '不要把 duration 调到 5000 以下，来不及点撤销'],
})
