import { InboxPage } from '@/components/blocks/inbox-page'
import type { Screen } from './index'
import { decide, pageState, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

function Inbox() {
  const { mode, decisions, handled, opened } = useDemo()
  return (
    <Stage slug="inbox" block="inbox-page">
      <InboxPage decisions={mode === 'empty' ? [] : decisions} handled={handled} defaultSelected={opened} onDecide={decide} {...pageState(mode)} />
    </Stage>
  )
}

export default { slug: 'inbox', title: '待处理', order: 1, summary: '员工等你决定的事，一件一件处理完。', Component: Inbox } satisfies Screen
