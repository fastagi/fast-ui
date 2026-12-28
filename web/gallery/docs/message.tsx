import { GitMerge } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { Composer } from '@/components/fastui/composer'
import { Message, MessageList, type MessageStatus } from '@/components/fastui/message'
import { StatusBadge, StatusDot } from '@/components/fastui/status'
import { defineDoc } from '../doc'

const REPLY = '找到了：完成状态只存在内存里，一刷新就没了。\n\n我会这样改：\n\n1. 把状态保存到本地\n2. 启动时先读回来\n3. 补一条刷新后的测试\n\n改完把结果发给你**验收**。'

const FOLLOW_UP = '收到补充要求。我会把新增的检查项写进**验收**清单，完成后附上测试结果。'

interface ChatItem { id: number; author: 'person' | 'agent'; text: string; status: MessageStatus }

const PullRequest = () => (
  <Card padded={false} className="px-3.5 py-3">
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
      <GitMerge aria-hidden className="size-4 shrink-0 text-[var(--fu-success-fg)]" />
      <span className="font-medium">PR #12</span>
      <span className="tabular-nums text-[var(--fu-ink-2)]">+24 −6</span>
      <StatusBadge tone="success" className="ml-auto">4/4 通过</StatusBadge>
    </div>
  </Card>
)

function ChatDemo({ name, status, time, card }: { name: string; status: MessageStatus; time: boolean; card: boolean }) {
  const [items, setItems] = useState<ChatItem[]>([
    { id: 1, author: 'person', text: '刷新后完成状态丢了，修一下', status: 'done' },
    { id: 2, author: 'agent', text: status === 'queued' ? '' : status === 'done' ? REPLY : REPLY.slice(0, 52), status },
  ])
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])
  const busy = items.some((item) => item.status === 'streaming')
  const update = (id: number, patch: Partial<ChatItem>) => setItems((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)))

  const streamReply = (id: number) => {
    clearInterval(timer.current)
    const response = id === 2 ? REPLY : FOLLOW_UP
    let length = 0
    update(id, { text: '', status: 'streaming' })
    timer.current = setInterval(() => {
      length += 3
      const done = length >= response.length
      update(id, { text: response.slice(0, length), status: done ? 'done' : 'streaming' })
      if (done) clearInterval(timer.current)
    }, 70)
  }
  const sendMessage = (text: string) => {
    const id = items.length + 1
    setItems((list) => [...list, { id, author: 'person', text, status: 'done' }, { id: id + 1, author: 'agent', text: '', status: 'streaming' }])
    streamReply(id + 1)
  }
  const stopReply = () => {
    clearInterval(timer.current)
    setItems((list) => list.map((item) => (item.status === 'streaming' ? { ...item, status: 'stopped' } : item)))
  }

  return (
    <div className="flex h-[520px] w-full max-w-[560px] flex-col gap-4">
      <MessageList jumpKey={items.length}>
        {items.map((item) => (
          <Message key={item.id} author={item.author} name={item.author === 'agent' ? name || undefined : undefined} time={time ? '14:32' : undefined} text={item.text} status={item.status} onRetry={busy ? undefined : () => streamReply(item.id)}>
            {card && item.author === 'agent' && item.status === 'done' && <PullRequest />}
          </Message>
        ))}
      </MessageList>
      <Composer busy={busy} onSend={sendMessage} onStop={stopReply} placeholder="再说一句，看它怎么回" labels={{ busy: `${name || '员工'}正在回复` }} />
    </div>
  )
}

function QuestionDemo() {
  const [answer, setAnswer] = useState('')
  return (
    <div className="flex w-full max-w-[480px] flex-col gap-[18px]">
      <Message author="system" text="王磊把任务交给了产品员工" />
      <Message author="agent" name="产品员工">
        <Card className="px-4 py-3.5">
          <div className="flex items-center gap-2 text-[13px] text-[var(--fu-ink-2)]"><StatusDot tone={answer ? 'success' : 'attention'} />{answer ? '已回答' : '需求澄清'}</div>
          <p className="mb-3 mt-2 text-[14px] font-medium">完成的事项，隐藏还是置灰？</p>
          {answer ? <p className="m-0 text-[14px] text-[var(--fu-ink-2)]">你选了：{answer}</p> : <div className="flex flex-wrap gap-2"><Button onClick={() => setAnswer('置灰保留')}>置灰保留</Button><Button variant="secondary" onClick={() => setAnswer('隐藏')}>隐藏</Button></div>}
        </Card>
      </Message>
    </div>
  )
}

const quote = (text: string) => JSON.stringify(text)

export default defineDoc({
  slug: 'message',
  restartOn: ['status'],
  source: 'message',
  summary: '看清是谁说的、说完了没有。交付和审批可以直接放在消息里，不用跳走。',
  controls: {
    name: { type: 'text', label: '员工名字', default: '前端员工' },
    status: { type: 'select', label: '第一条回复的状态', default: 'done', options: [{ value: 'done', label: '已完成' }, { value: 'streaming', label: '正在回复' }, { value: 'queued', label: '排队中' }, { value: 'failed', label: '失败' }, { value: 'stopped', label: '被停止' }] },
    time: { type: 'boolean', label: '显示时间', default: false },
    card: { type: 'boolean', label: '消息里放交付卡', default: false },
  },
  render: (v) => <ChatDemo {...v} />,
  code: ({ name, status, time, card }) => `import { useEffect, useRef, useState } from 'react'
${card ? "import { Card } from '@/components/fastui/card'\n" : ''}import { Composer } from '@/components/fastui/composer'
import { Message, MessageList, type MessageStatus } from '@/components/fastui/message'

interface ChatItem {
  id: number
  author: 'person' | 'agent'
  text: string
  status: MessageStatus
}

const agentName = ${quote(name || '员工')}
const REPLY = ${quote(REPLY)}
const FOLLOW_UP = ${quote(FOLLOW_UP)}

export function Example() {
  const [items, setItems] = useState<ChatItem[]>([
    { id: 1, author: 'person', text: '刷新后完成状态丢了，修一下', status: 'done' },
    { id: 2, author: 'agent', text: ${status === 'queued' ? "''" : status === 'done' ? 'REPLY' : 'REPLY.slice(0, 52)'}, status: '${status}' },
  ])
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])
  const busy = items.some((item) => item.status === 'streaming')

  function update(id: number, patch: Partial<ChatItem>) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  // 模拟逐字返回。接真实接口时，收到一段就更新一次 text
  function streamReply(id: number) {
    clearInterval(timer.current)
    const response = id === 2 ? REPLY : FOLLOW_UP
    let length = 0
    update(id, { text: '', status: 'streaming' })
    timer.current = setInterval(() => {
      length += 3
      const done = length >= response.length
      update(id, { text: response.slice(0, length), status: done ? 'done' : 'streaming' })
      if (done) clearInterval(timer.current)
    }, 70)
  }

  function sendMessage(text: string) {
    const id = items.length + 1
    setItems((list) => [
      ...list,
      { id, author: 'person', text, status: 'done' },
      { id: id + 1, author: 'agent', text: '', status: 'streaming' },
    ])
    streamReply(id + 1)
  }

  // 停止后保留已经写出来的文字
  function stopReply() {
    clearInterval(timer.current)
    setItems((list) =>
      list.map((item) => (item.status === 'streaming' ? { ...item, status: 'stopped' } : item)),
    )
  }

  return (
    <div className="flex h-[520px] w-full max-w-[560px] flex-col gap-4">
      <MessageList jumpKey={items.length}>
        {items.map((item) => (
          <Message
            key={item.id}
            author={item.author}
            name={item.author === 'agent' ? agentName : undefined}${time ? '\n            time="14:32"' : ''}
            text={item.text}
            status={item.status}
            onRetry={busy ? undefined : () => streamReply(item.id)}
          ${card ? `>
            {item.author === 'agent' && item.status === 'done' && (
              <Card title="PR #12" description="+24 −6，4/4 通过" />
            )}
          </Message>` : '/>'}
        ))}
      </MessageList>
      <Composer busy={busy} onSend={sendMessage} onStop={stopReply} placeholder="再说一句，看它怎么回" />
    </div>
  )
}`,
  examples: [
    {
      title: '消息里直接回答',
      note: 'children 放在文字下面。需要你决定的事，在对话里就能处理。',
      render: () => <QuestionDemo />,
      code: `import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { Message } from '@/components/fastui/message'

export function Example() {
  const [answer, setAnswer] = useState('')

  return (
    <div className="flex flex-col gap-[18px]">
      <Message author="system" text="王磊把任务交给了产品员工" />
      <Message author="agent" name="产品员工">
        <Card title="完成的事项，隐藏还是置灰？" description={answer ? '你选了：' + answer : '需求澄清'}>
          {!answer && (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setAnswer('置灰保留')}>置灰保留</Button>
              <Button variant="secondary" onClick={() => setAnswer('隐藏')}>隐藏</Button>
            </div>
          )}
        </Card>
      </Message>
    </div>
  )
}`,
    },
    {
      title: '排队和没发出去',
      render: () => (
        <div className="flex w-full max-w-[480px] flex-col gap-[18px]">
          <Message author="person" text="顺便把登录页也改一下" status="queued" />
          <Message author="person" text="窄屏也看一眼" status="failed" statusText="没发出去，网络断开了" />
        </div>
      ),
      code: `import { Message } from '@/components/fastui/message'

export function Example() {
  return (
    <div className="flex flex-col gap-[18px]">
      <Message author="person" text="顺便把登录页也改一下" status="queued" />
      <Message author="person" text="窄屏也看一眼" status="failed" statusText="没发出去，网络断开了" />
    </div>
  )
}`,
    },
  ],
  api: [
    { component: 'Message', props: [
      { name: 'author', type: "'person' | 'agent' | 'system'", description: '必填。人在右边，员工在左边带头像，系统消息居中变淡。' },
      { name: 'status', type: "'queued' | 'streaming' | 'done' | 'failed' | 'stopped'", default: "'done'", description: '正在回复时末尾有光标。停止和失败都会保留已有文字。' },
      { name: 'name', type: 'string', description: '员工名字，显示在消息上方。作者是人时只给读屏软件用。' },
      { name: 'avatar', type: 'ReactNode', description: '替换默认的员工头像。' },
      { name: 'time', type: 'string', description: '已经格式化好的时间。' },
      { name: 'text', type: 'string', default: "''", description: '正文。员工的文字按 Markdown 显示，人和系统的文字原样显示。' },
      { name: 'statusText', type: 'ReactNode', description: '替换排队、失败、停止时的内置说明，比如写清失败原因。' },
      { name: 'onRetry', type: '() => void', description: '传了以后，失败时显示重试按钮。' },
      { name: 'children', type: 'ReactNode', description: '放在文字下面的卡片或附件。' },
    ] },
    { component: 'MessageList', props: [
      { name: 'label', type: 'string', default: "'对话'", description: '这段对话的名字，给读屏软件用。' },
      { name: 'jumpKey', type: 'string | number', description: '值一变就回到最新。比如传消息条数，自己发消息后会自动到底。' },
      { name: 'jumpLabel', type: 'string', default: "'回到最新'", description: '往上翻以后出现的按钮文字。' },
      { name: 'children', type: 'ReactNode', description: '消息。外层要有高度，或放在 flex 竖排里。' },
    ] },
  ],
  whenToUse: ['人和员工的对话', '在对话里展示交付、审批、提问这些卡片', '回复一段段出现，需要能中途停下'],
  whenNot: ['展示执行步骤，用 RunTimeline', '展示原始日志，用 LogStream'],
  keyboard: [{ keys: 'Tab', action: '进入消息列表，再用方向键滚动' }],
  forAgents: [
    '回复过程中只更新同一条消息的 text，不要每段新建一条',
    '用户停止用 stopped，出错用 failed，两种情况都保留已有文字',
    '员工消息的 text 直接传 Markdown 字符串，不要先转成 HTML',
    '消息列表用 MessageList，不要自己写滚动到底，否则会把往上翻的人拉回来',
    'jumpKey 传消息条数，不要传文字长度',
    '消息里的卡片放 children，一条消息最多一张需要处理的卡片',
  ],
})
