import { ContextMeter } from '@/components/fastui/context-meter'
import { defineDoc } from '../doc'

const keep = '到 90% 会自动整理旧日志，代码保留。'
function usageNote(note: string, total: number, limit: number) {
  if (note !== keep) return note
  if (total >= limit) return '上下文已满，请先归档旧日志或新建对话。'
  return total >= limit * 0.9 ? '已到整理阈值，将整理旧日志并保留代码。' : note
}

export default defineDoc({
  slug: 'context-meter',
  source: 'context-meter',
  summary: '还剩多少空间、被什么占了、满了会怎样。',
  controls: {
    code: { type: 'number', label: '代码，千 token', default: 84, min: 0, max: 200, step: 2 },
    chat: { type: 'number', label: '对话，千 token', default: 48, min: 0, max: 200, step: 2 },
    logs: { type: 'number', label: '日志，千 token', default: 24, min: 0, max: 200, step: 2 },
    limit: { type: 'select', label: '总容量', default: '200', options: [{ value: '200', label: '200k' }, { value: '1000', label: '1M' }] },
    note: { type: 'text', label: '说明', default: keep },
  },
  render: ({ code, chat, logs, limit, note }) => (
    <ContextMeter className="max-w-[400px]" limit={Number(limit) * 1000} compactAt={0.9} note={usageNote(note, code + chat + logs, Number(limit)) || undefined} segments={[{ label: '代码', tokens: code * 1000 }, { label: '对话', tokens: chat * 1000 }, { label: '日志', tokens: logs * 1000 }]} />
  ),
  code: ({ code, chat, logs, limit, note }) => `import { ContextMeter } from '@/components/fastui/context-meter'

export function Example() {
  return (
    <ContextMeter
      limit={${Number(limit) * 1000}}
      compactAt={0.9}${note ? `\n      note={${JSON.stringify(usageNote(note, code + chat + logs, Number(limit)))}}` : ''}
      segments={[
        { label: '代码', tokens: ${code * 1000} },
        { label: '对话', tokens: ${chat * 1000} },
        { label: '日志', tokens: ${logs * 1000} },
      ]}
    />
  )
}`,
  examples: [
    {
      title: '只知道总数',
      note: '没有分类数据时传一段就行。',
      render: () => <ContextMeter limit={200_000} segments={[{ label: '已用', tokens: 186_000 }]} note="快满了，建议开一个新对话继续。" />,
      code: `import { ContextMeter } from '@/components/fastui/context-meter'

export function TotalOnly() {
  return (
    <ContextMeter
      limit={200_000}
      segments={[{ label: '已用', tokens: 186_000 }]}
      note="快满了，建议开一个新对话继续。"
    />
  )
}`,
    },
  ],
  api: [
    { component: 'ContextMeter', props: [
      { name: 'segments', type: 'ContextSegment[]', description: '被什么占用，从大到小排。最多四段，再多就分不清了。' },
      { name: 'limit', type: 'number', description: '总容量，单位 token。' },
      { name: 'compactAt', type: 'number', description: '到多少会自动整理，0 到 1。会在条上画一道线。产品没有这个功能就不传。' },
      { name: 'note', type: 'ReactNode', description: '条下面的说明。不传时，有 compactAt 才会自动写一句。' },
      { name: 'label', type: 'string', default: "'上下文用量'", description: '给读屏软件的名字。' },
    ] },
    { component: 'ContextSegment', props: [
      { name: 'label', type: 'string', description: '类别名，不能重复。' },
      { name: 'tokens', type: 'number', description: '占用的 token 数，传原始数字，不要先除以 1000。' },
    ] },
  ],
  whenToUse: ['长任务里，让人知道快装不下了', '解释为什么它忘了前面的内容'],
  whenNot: ['显示花了多少钱，用预算', '显示任务进度。用量涨了不代表快做完了'],
  forAgents: [
    'limit 和 tokens 单位都是 token，不是 k',
    '总量由 segments 相加得出，不要另外加一段“总计”或“剩余”',
    '产品真的会自动整理时才传 compactAt',
    '超过 compactAt 会自动变成“快满了”，没传时按 90% 算。不要自己换颜色',
  ],
})
