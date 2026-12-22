import { TasksPage } from '@/components/blocks/tasks-page'
import { navigate } from '../router'
import type { Screen } from './index'
import { decide, pageState, setDemo, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

function Tasks() {
  const { mode, decisions, tasks } = useDemo()
  return (
    <Stage slug="tasks" block="tasks-page">
      <TasksPage
        decisions={mode === 'empty' ? [] : decisions}
        tasks={mode === 'empty' ? [] : tasks}
        onDecide={decide}
        onOpenDecision={(item) => { setDemo({ opened: item.id }); navigate('/screens/inbox') }}
        onOpenTask={() => navigate('/screens/workbench')}
        onNewTask={() => navigate('/screens/workbench')}
        {...pageState(mode)}
      />
    </Stage>
  )
}

export default { slug: 'tasks', title: '任务', order: 3, summary: '最久没处理的事放在最前，其余排成行。', Component: Tasks } satisfies Screen
