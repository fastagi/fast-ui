'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/kit/button-clean'
import { AssistantMark, CommentThread, type ThreadMessage } from '@/components/kit/comment-thread-clean'

const me = { name: '小林' }
const assistant = { name: '审查助手', avatar: <AssistantMark />, assistant: true }

const start = (): ThreadMessage[] => [
  { id: 'm1', author: { name: '阿青' }, createdAt: Date.now() - 12 * 60_000, text: '@审查助手 登录失败时没有提示原因，帮忙补上，顺便加一条测试。' },
  {
    id: 'm2',
    author: assistant,
    createdAt: Date.now() - 9 * 60_000,
    text: '已经补上。密码错误和账号锁定现在会显示不同的提示。',
    status: '改了 2 个文件，测试通过',
    details: ['login.ts：区分密码错误和账号锁定', 'login.test.ts：新增 3 条测试', '全部 128 条测试通过'],
  },
]

function answer(): Promise<ThreadMessage> {
  return new Promise((resolve) => setTimeout(() => resolve({
    id: crypto.randomUUID(),
    author: assistant,
    createdAt: Date.now(),
    text: '收到，已经按你的意思改好，可以再看一遍。',
    status: '更新了这个合并请求',
    details: ['调整了提示文字', '重新跑了登录相关的测试'],
  }), 2200))
}

export function CommentThreadExample() {
  const [open, setOpen] = useState(true)
  const [messages] = useState(start)
  const panel = useRef<HTMLDivElement>(null)
  const reopening = useRef(false)
  useEffect(() => {
    if (!reopening.current || !open) return
    reopening.current = false
    panel.current?.querySelector<HTMLButtonElement>('button')?.focus()
  }, [open])
  return <>
    {!open && <Button autoFocus variant="secondary" onClick={() => { reopening.current = true; setOpen(true) }}>打开评论</Button>}
    <div ref={panel} hidden={!open} className="[&[hidden]]:hidden flex w-[400px] max-w-full justify-center">
      <CommentThread
        title="登录接口的提示"
        messages={messages}
        currentUser={me}
        assistant={assistant}
        onReply={(text) => (text.includes('@审查助手') ? answer() : undefined)}
        onClose={() => setOpen(false)}
      />
    </div>
  </>
}
