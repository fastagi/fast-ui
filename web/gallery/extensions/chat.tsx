import { Chat } from '@/components/fastui/conversation'

export function Example({ en = false } = {}) {
  return (
    <Chat
      initial={[{ role: 'assistant', body: en ? 'What would you like to do?' : '今天想做什么？' }]}
      label={en ? 'Write a message' : '输入消息'}
      send={en ? 'Send' : '发送'}
      onSend={() => {}}
    />
  )
}
