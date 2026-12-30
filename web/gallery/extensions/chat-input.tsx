import { useState } from 'react'
import { ChatInput } from '@/components/fastui/conversation'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <ChatInput label={en ? 'Write a message' : '输入消息'} send={en ? 'Send' : '发送'} onSend={setResult} />
      <output>{result}</output>
    </div>
  )
}
