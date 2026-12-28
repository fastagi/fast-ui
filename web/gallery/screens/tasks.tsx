import { TasksPage } from '@/components/blocks/tasks-page'
import { openScreen } from '../router'
import { decide, pageState, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

function Tasks() {
  const { mode, decisions, tasks } = useDemo()
  return (
    <Stage slug="tasks" block="tasks-page">
      <TasksPage
        decisions={mode === 'empty' ? [] : decisions}
        tasks={mode === 'empty' ? [] : tasks}
        onDecide={decide}
        onOpenDecision={(item) => openScreen('inbox', item.id)}
        onOpenTask={(item) => openScreen('workbench', item.id)}
        onNewTask={() => openScreen('workbench', 'new')}
        {...pageState(mode)}
      />
    </Stage>
  )
}

export default { Component: Tasks }
