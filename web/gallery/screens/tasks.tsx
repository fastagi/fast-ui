import { TasksPage } from '@/components/blocks/tasks-page'
import { openScreen, useScreenSelection } from '../router'
import { decide, pageState, setDemo, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

function Tasks() {
  const { mode, decisions, tasks, focusIds } = useDemo()
  const board = useScreenSelection('view')==='board'
  return (
    <Stage slug="tasks" block="tasks-page">
      <TasksPage defaultView={board?'board':'list'} focusIds={focusIds} onFocusChange={focusIds=>setDemo({focusIds})}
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
