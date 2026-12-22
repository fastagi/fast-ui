import { Paperclip } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Composer, type ComposerAttachment } from '@/components/fastui/composer'
import { attrs, defineDoc } from '../doc'

const people = [
  { id: 'fe', name: '前端员工', note: '空闲', keywords: 'qianduan' },
  { id: 'pm', name: '产品员工', note: '空闲', keywords: 'chanpin' },
  { id: 'qa', name: '测试员工', note: '还有 2 个任务', keywords: 'ceshi' },
]
const commands = [
  { name: '计划', description: '先给方案，不动代码', keywords: 'plan' },
  { name: '验收', description: '按清单检查一遍', keywords: 'review' },
  { name: '停止', description: '停下当前任务', keywords: 'stop' },
]
const sampleFiles: ComposerAttachment[] = [{ id: 'shot', name: '刷新后丢状态.png', note: '240 KB' }]
const checkDetail = (text: string) => (!text.startsWith('/') && text.replace(/@\S+/g, '').trim().length < 6 ? '说具体一点，员工少问一轮' : undefined)

interface DemoProps { placeholder: string; maxRows: number; queueWhileBusy: boolean; remind: boolean; files: boolean; disabled: boolean }

function DispatchDemo({ remind, files: withFiles, placeholder, ...rest }: DemoProps) {
  const [sent, setSent] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [files, setFiles] = useState(withFiles ? sampleFiles : [])
  const picker = useRef<HTMLInputElement>(null)

  // A reply lasts four seconds here, long enough to try the stop button.
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setBusy(false), 4000)
    return () => clearTimeout(timer)
  }, [busy])

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <Composer
        {...rest}
        placeholder={placeholder || undefined}
        busy={busy}
        people={people}
        commands={commands}
        check={remind ? checkDetail : undefined}
        attachments={files}
        onRemoveAttachment={(id) => setFiles((list) => list.filter((file) => file.id !== id))}
        onSend={(text) => { setSent((list) => [...list, text || '（只有附件）']); setFiles([]); setBusy(true) }}
        onStop={() => setBusy(false)}
        tools={withFiles && (
          <>
            <input ref={picker} type="file" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) setFiles((list) => [...list, { id: crypto.randomUUID(), name: file.name, note: `${Math.ceil(file.size / 1024)} KB` }]); e.target.value = '' }} />
            <Button variant="ghost" size="icon" aria-label="添加附件" disabled={rest.disabled} className="-ml-2" onClick={() => picker.current?.click()}><Paperclip aria-hidden className="size-4" /></Button>
          </>
        )}
      />
      <p className="m-0 min-h-5 break-words px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{sent.length ? `已派出 ${sent.length} 条，最近一条：${sent[sent.length - 1]}` : '输入 @ 选员工，输入 / 看命令'}</p>
    </div>
  )
}

function RetryDemo() {
  const attempts = useRef(0)
  const [sent, setSent] = useState('')
  return (
    <div className="flex w-full max-w-[480px] flex-col gap-3">
      <Composer
        defaultValue="刷新后丢状态，修一下"
        onSend={async (text) => {
          await new Promise((done) => setTimeout(done, 700))
          if (attempts.current++ === 0) throw new Error('offline')
          setSent(text)
        }}
      />
      <p className="m-0 min-h-5 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{sent ? `发出去了：${sent}` : '第一次发送会失败，再点一次就成功'}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'composer',
  source: 'composer',
  summary: '说一句话就能派活。发出去之前提醒缺什么，回复过程中随时能停。',
  controls: {
    placeholder: { type: 'text', label: '占位文字', default: '交代一件事，@ 指派员工，/ 用命令' },
    maxRows: { type: 'number', label: '最多几行后滚动', default: 8, min: 2, max: 12 },
    remind: { type: 'boolean', label: '提醒缺少的信息', default: true },
    queueWhileBusy: { type: 'boolean', label: '回复中也能继续派', default: false },
    files: { type: 'boolean', label: '带附件', default: false },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: (v) => <DispatchDemo {...v} />,
  code: ({ remind, files, ...v }) => `import { useState } from 'react'
import { Composer${files ? ', type ComposerAttachment' : ''} } from '@/components/fastui/composer'

const people = [
  { id: 'fe', name: '前端员工', note: '空闲', keywords: 'qianduan' },
  { id: 'pm', name: '产品员工', note: '空闲', keywords: 'chanpin' },
  { id: 'qa', name: '测试员工', note: '还有 2 个任务', keywords: 'ceshi' },
]
const commands = [
  { name: '计划', description: '先给方案，不动代码', keywords: 'plan' },
  { name: '验收', description: '按清单检查一遍', keywords: 'review' },
  { name: '停止', description: '停下当前任务', keywords: 'stop' },
]
${remind ? `
// 只提醒，不拦着发送
function checkDetail(text: string) {
  const task = text.replace(/@\\S+/g, '').trim()
  return !text.startsWith('/') && task.length < 6 ? '说具体一点，员工少问一轮' : undefined
}
` : ''}
export function Example() {
  const [busy, setBusy] = useState(false)
${files ? `  const [files, setFiles] = useState<ComposerAttachment[]>([
    { id: 'shot', name: '刷新后丢状态.png', note: '240 KB' },
  ])
` : ''}
  async function sendMessage(text: string) {
    // 换成你的接口。出错时直接抛出，输入框会留住文字并给出重试
    console.log('send', text)
${files ? '    setFiles([])\n' : ''}    setBusy(true) // 回复结束时改回 false
  }

  function stopReply() {
    setBusy(false)
  }

  return (
    <Composer${attrs(v, { placeholder: '交代一件事，@ 指派员工，/ 用命令', maxRows: 8, queueWhileBusy: false, disabled: false }, 4).trimEnd()}
      people={people}
      commands={commands}
      busy={busy}
      onSend={sendMessage}
      onStop={stopReply}${remind ? '\n      check={checkDetail}' : ''}${files ? '\n      attachments={files}\n      onRemoveAttachment={(id) => setFiles((list) => list.filter((file) => file.id !== id))}' : ''}
    />
  )
}`,
  thumb: () => <Composer defaultValue="@前端员工 刷新后丢状态，修一下" onSend={() => {}} />,
  examples: [
    {
      title: '发送失败后重试',
      note: '让 onSend 返回的 Promise 报错就行。文字会留在原处，按钮变成重试。',
      render: () => <RetryDemo />,
      code: `import { Composer } from '@/components/fastui/composer'

async function sendMessage(text: string) {
  const response = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!response.ok) throw new Error('send failed')
}

export function Example() {
  return <Composer defaultValue="刷新后丢状态，修一下" onSend={sendMessage} />
}`,
    },
    {
      title: '放在页面顶部',
      note: '上方没有空间时，让菜单往下开。',
      render: () => <Composer className="max-w-[480px] self-start" menuSide="bottom" defaultValue="" people={people} commands={commands} onSend={() => {}} />,
      code: `import { Composer } from '@/components/fastui/composer'

const people = [{ id: 'fe', name: '前端员工', note: '空闲' }]

function sendMessage(text: string) {
  console.log('send', text)
}

export function Example() {
  return <Composer menuSide="bottom" people={people} onSend={sendMessage} />
}`,
    },
  ],
  api: [
    { component: 'Composer', props: [
      { name: 'onSend', type: '(text: string) => void | Promise<unknown>', description: '必填。返回 Promise 时，文字留到它完成；报错就保留文字并显示重试。消息被接收就该完成，不要等整条回复。' },
      { name: 'busy', type: 'boolean', default: 'false', description: '员工正在回复。发送按钮原地变成停止，大小不变。' },
      { name: 'onStop', type: '() => void', description: '点停止时调用。不传的话停止按钮不可用。' },
      { name: 'queueWhileBusy', type: 'boolean', default: 'false', description: '回复过程中按回车也能发送，按钮仍然是停止。' },
      { name: 'check', type: '(text: string) => string | undefined', description: '返回缺少什么，显示在输入框下方。只提醒，不拦发送。' },
      { name: 'people', type: 'readonly MentionPerson[]', default: '[]', description: '输入 @ 时可以选的人。' },
      { name: 'commands', type: 'readonly SlashCommand[]', default: '[]', description: '在开头输入 / 时可以选的命令，name 不带斜杠。' },
      { name: 'attachments', type: 'readonly ComposerAttachment[]', default: '[]', description: '要显示的附件，每项有 id、name 和可选的 note。列表由你保管，发送后也由你清空。只有附件没有文字也能发送，这时 text 是空字符串。' },
      { name: 'onRemoveAttachment', type: '(id: string) => void', description: '点附件上的移除时调用。不传就不显示移除按钮。' },
      { name: 'tools', type: 'ReactNode', description: '左下角的位置，比如添加附件的按钮。' },
      { name: 'value', type: 'string', description: '由外部控制文字时传。不传就由组件自己保管。' },
      { name: 'defaultValue', type: 'string', default: "''", description: '自己保管文字时的初始内容。' },
      { name: 'onValueChange', type: '(text: string) => void', description: '文字变化时调用，包括发送后清空。' },
      { name: 'placeholder', type: 'string', description: '没有内容时的提示。不传时用内置文字。' },
      { name: 'maxRows', type: 'number', default: '8', description: '输入框随内容长高，超过这个行数就在里面滚动。' },
      { name: 'menuSide', type: "'top' | 'bottom'", default: "'top'", description: '提及和命令菜单往哪边开。' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '不能输入也不能发送。回复中仍然可以停止。' },
      { name: 'labels', type: 'Partial<ComposerLabels>', description: '替换内置文字：input、send、stop、retry、empty、ready、sending、busy、queue、failed、failedWhileBusy。' },
    ] },
  ],
  whenToUse: ['用一句话给员工派活', '对话页底部的输入区', '回复过程中需要随时能停'],
  whenNot: ['只填一个短字段，用 Field', '必须填完固定几项才能提交，用表单'],
  keyboard: [
    { keys: 'Enter', action: '发送。菜单打开时选中当前项。拼音选字时不会发送' },
    { keys: 'Shift + Enter', action: '换行' },
    { keys: '@', action: '打开员工菜单，继续输入可以筛选' },
    { keys: '/', action: '在开头输入时打开命令菜单' },
    { keys: '↑ / ↓', action: '在菜单里移动' },
    { keys: 'Esc', action: '关掉菜单，文字不变' },
  ],
  forAgents: [
    'onSend 返回的 Promise 只代表消息已被接收。回复的过程用 busy 表示',
    '发送失败时抛出错误，不要自己清空或恢复文字',
    '不要再加一个停止按钮，busy 为 true 时发送按钮就是停止',
    'check 只返回提醒文字，不能用来阻止发送',
    'commands 的 name 不带斜杠，写“计划”，不写“/计划”',
    'queueWhileBusy 为 true 时，把新消息显示为 status="queued"',
  ],
})
