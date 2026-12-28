import { useScreenSelection } from '../router'
import { InboxPage } from '@/components/blocks/inbox-page'
import { decide, pageState, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

function Inbox() {
  const { mode, decisions, handled } = useDemo()
  const opened = useScreenSelection('decision') ?? undefined
  return (
    <Stage slug="inbox" block="inbox-page">
      <InboxPage decisions={mode === 'empty' ? [] : decisions} handled={handled} defaultSelected={opened} onDecide={decide} {...pageState(mode)} />
    </Stage>
  )
}

export default { Component: Inbox }
