import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { AssistantMark, CommentThread, type ThreadMessage } from '@/components/affectui/comment-thread-clean'
import { defineOriginal } from '../originals'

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

function Demo() {
  const [open, setOpen] = useState(true)
  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>打开评论</Button>
  return (
    <div className="flex w-[400px] max-w-full justify-center">
      <CommentThread
        title="登录接口的提示"
        messages={start()}
        currentUser={me}
        assistant={assistant}
        onReply={(text) => (text.includes('@审查助手') ? answer() : undefined)}
        onClose={() => setOpen(false)}
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'comment-thread',
  name: 'CommentThread',
  title: '评论对话',
  summary: '一条评论和它的回复，回复里写上 @审查助手 就会得到回答，做过的事可以展开看。',
  render: () => <Demo />,
  code: `import { AssistantMark, CommentThread, type ThreadMessage } from '@/components/affectui/comment-thread-clean'

const assistant = { name: '审查助手', avatar: <AssistantMark />, assistant: true }

const messages: ThreadMessage[] = [
  { id: 'm1', author: { name: '阿青' }, createdAt: Date.now() - 12 * 60_000, text: '@审查助手 登录失败时没有提示原因，帮忙补上。' },
  {
    id: 'm2',
    author: assistant,
    createdAt: Date.now() - 9 * 60_000,
    text: '已经补上，两种失败会显示不同的提示。',
    status: '改了 2 个文件，测试通过',
    details: ['login.ts：区分密码错误和账号锁定', 'login.test.ts：新增 3 条测试'],
  },
]

// 换成你自己的接口
async function ask(text: string): Promise<ThreadMessage> {
  await new Promise((resolve) => setTimeout(resolve, 2000))
  return { id: crypto.randomUUID(), author: assistant, createdAt: Date.now(), text: \`收到：\${text}\` }
}

export function Example() {
  return (
    <CommentThread
      title="登录接口的提示"
      messages={messages}
      currentUser={{ name: '小林' }}
      assistant={assistant}
      onReply={(text) => (text.includes('@审查助手') ? ask(text) : undefined)}
    />
  )
}`,
})
