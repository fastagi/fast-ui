import { useState } from 'react'
import { TaskBoard } from '@/components/fastui/motion-gestures'

export function Example({ en = false } = {}) {
  const [tasks, set] = useState([
    { id: 'design', done: false },
    { id: 'test', done: false },
    { id: 'api', done: true },
  ])
  const titles: Record<string, string> = en
    ? { design: 'Design', test: 'Test', api: 'API' }
    : { design: '设计', test: '测试', api: '接口' }
  return (
    <TaskBoard
      tasks={tasks.map((t) => ({ ...t, title: titles[t.id] }))}
      moveLabel={en ? 'Move to other column' : '移至另一列'}
      columns={en ? ['To do', 'Done'] : ['待办', '已完成']}
      onChange={set}
    />
  )
}
