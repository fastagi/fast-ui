import { WorkbenchPage, type PageMessage } from '@/components/blocks/workbench-page'
import { EmptyState } from '@/components/fastui/empty-state'
import { Button } from '@/components/fastui/button'
import { openScreen } from '../../router'
import { addNote, addTask, pageState, useDemo } from './demo'

const summary: Record<string, string> = {
  spec: '已完成新增和编辑两项测试，还需验证刷新后的状态。',
  deps: 'build-mac-02 暂时没有响应，设备恢复后继续检查。',
  narrow: '已修复登录页在窄屏下的布局，并完成回归检查。',
  export: '导出中断，未生成交班文件。请确认需要导出的日期范围。',
}

/** Related demo tasks have their own context. Never show another task's approval card or patch. */
export function TaskConversation({ id }: { id: string }) {
  const { mode, tasks, notes } = useDemo()
  const task = tasks.find((item) => item.id === id)
  const creating = id === 'new'
  if (!creating && !task) return (
    <EmptyState title="这条演示任务已重置" description="本地创建的任务只在当前演示中保留。"
      action={<Button variant="secondary" onClick={() => openScreen('tasks')}>返回任务</Button>} />
  )
  const messages: PageMessage[] = []
  if (task) {
    const detail = task.id === 'deps' && task.status === 'succeeded'
      ? 'studio-mini 已补跑每日依赖检查，任务完成。' : summary[task.id]
    if (detail) messages.push({ id: 'summary', author: 'agent', name: task.agent, text: detail })
    for (const [index, text] of (notes[task.id] ?? []).entries()) {
      messages.push({ id: 'note-' + index, author: 'person', text })
    }
    if (notes[task.id]?.length) messages.push({ id: 'accepted', author: 'system', text: '已记录在本地演示中，未发送至外部服务。' })
  }
  return <WorkbenchPage
    title={task?.title ?? '新任务'}
    subtitle={task ? [task.agent, task.meta].filter(Boolean).join(' · ') : '本地演示 · 输入任务说明后加入队列'}
    run={task && { status: task.status, statusLabel: task.statusLabel }}
    messages={messages}
    composer={{
      placeholder: creating ? '说说要做什么' : '补充任务说明',
      onSend: async (text) => {
        if (mode === 'offline') throw new Error('offline')
        if (task) addNote(task.id, text)
        else openScreen('workbench', addTask(text))
      },
    }}
    {...pageState(mode)}
  />
}
