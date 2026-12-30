import { ChatDialogue } from '@/components/fastui/conversation'

export function Example({ en = false } = {}) {
  return (
    <ChatDialogue
      messages={[
        { role: 'user', body: en ? 'How is it going?' : '进度如何？' },
        { role: 'assistant', body: en ? 'Awaiting review' : '等待审核' },
      ]}
    />
  )
}
