import { useScreenSelection } from '../router'
import { InboxPage } from '@/components/blocks/inbox-page'
import { decide, pageState, setDemo, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

function Inbox() {
  const { mode, decisions, handled, archivedIds } = useDemo()
  const opened = useScreenSelection('decision') ?? undefined
  return (
    <Stage slug="inbox" block="inbox-page">
      <InboxPage archivedIds={archivedIds}
        onArchiveChange={(item,archived)=>setDemo({archivedIds:archived?[...archivedIds,item.id]:archivedIds.filter(id=>id!==item.id)})}
        decisions={mode === 'empty' ? [] : decisions} handled={handled} defaultSelected={opened} onDecide={decide} {...pageState(mode)} />
    </Stage>
  )
}

export default { Component: Inbox }
