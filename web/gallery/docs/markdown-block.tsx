import { useEffect, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { MarkdownBlock } from '@/components/fastui/markdown-block'
import { attrs, defineDoc } from '../doc'

const SAMPLE = `## 原因

状态只放在 \`ref\` 里，**没有保存**，所以刷新就丢了。

\`\`\`ts
const saved = localStorage.getItem(KEY)
save(KEY, items)
\`\`\`

## 改法

- 启动时读取
- 每次修改后保存
  - 写入失败时提示

参考 [本地存储说明](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/localStorage)。`

const surface = 'w-full max-w-[520px] rounded-[14px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-5 py-[18px]'

function StreamDemo() {
  const [length, setLength] = useState(0)
  const [playing, setPlaying] = useState(false)
  const done = length >= SAMPLE.length
  useEffect(() => {
    if (!playing || done) return
    const timer = setTimeout(() => setLength(length + 2), 40)
    return () => clearTimeout(timer)
  }, [playing, done, length])
  return (
    <div className="flex w-full max-w-[520px] flex-col items-start gap-3">
      <div className={surface}><MarkdownBlock text={length ? SAMPLE.slice(0, length) : '点下面的按钮，看它一段段写出来。'} streaming={playing && !done} /></div>
      <Button variant="outline" onClick={() => { if (done || !length) setLength(1); setPlaying(done || !playing) }}>{done ? '再放一次' : playing ? '暂停' : '开始'}</Button>
    </div>
  )
}

export default defineDoc({
  slug: 'markdown-block',
  source: 'markdown-block',
  summary: '员工写的长回复，标题不抢眼，清单和代码好读，代码一点就能复制。',
  controls: {
    text: { type: 'text', label: '内容', default: SAMPLE },
    streaming: { type: 'boolean', label: '正在写', default: false },
  },
  render: (v) => <div className={surface}><MarkdownBlock {...v} /></div>,
  code: ({ text, streaming }) => `import { MarkdownBlock } from '@/components/fastui/markdown-block'

const text = ${JSON.stringify(text.split('\n'), null, 2)}.join('\\n')

export function Example() {
  return <MarkdownBlock text={text}${attrs({ streaming }, { streaming: false })} />
}`,
  thumb: () => <div className="w-full rounded-[14px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-4 py-3"><MarkdownBlock text={'## 原因\n状态只放在 `ref` 里，没有保存。\n- 启动时读取\n- 每次修改后保存'} /></div>,
  examples: [
    {
      title: '一边写一边显示',
      note: '写到一半的粗体、链接和代码块不会露出符号。',
      render: () => <StreamDemo />,
      code: `import { MarkdownBlock } from '@/components/fastui/markdown-block'

// text 每次传到目前为止的全文，写完后把 streaming 改成 false
export function Reply({ text, finished }: { text: string; finished: boolean }) {
  return <MarkdownBlock text={text} streaming={!finished} />
}`,
    },
  ],
  api: [{ component: 'MarkdownBlock', props: [
    { name: 'text', type: 'string', description: '必填。支持标题、段落、清单、行内代码、代码块、粗体和链接，其余内容按普通文字显示。' },
    { name: 'streaming', type: 'boolean', default: 'false', description: '内容还在增加。末尾显示光标，并收起没写完的符号。' },
  ] }],
  whenToUse: ['员工回复、计划说明、验收结论这类成段文字', '内容会一段段到达，需要边收边显示'],
  whenNot: ['要显示表格、图片或公式，这里只会显示成普通文字', '展示代码改动，用 DiffView', '展示原始日志，用 LogStream'],
  keyboard: [{ keys: 'Tab', action: '依次到链接、代码块和复制按钮。代码太宽时可用左右键滚动' }],
  forAgents: [
    '直接传 Markdown 原文，不要先转成 HTML',
    '每次传到目前为止的全文，不要只传新增的一段',
    'HTML 标签会原样显示成文字，这是为了安全，不要绕开',
    '链接只放行 http、https、mailto 和站内地址，其余按文字显示',
    '在 Message 里不用再套一层，员工消息的 text 已经这样显示',
  ],
})
