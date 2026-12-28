import { QuestionBlock, type QuestionOption } from '@/components/fastui/question-block'
import { attrs, defineDoc } from '../doc'

const options: QuestionOption[] = [
  { value: 'dim', label: '置灰保留', description: '还能看到谁做完了什么' },
  { value: 'hide', label: '直接隐藏', description: '列表更短' },
  { value: 'group', label: '放进“已完成”分组' },
]
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default defineDoc({
  slug: 'question-block',
  source: 'question-block',
  summary: '需求没写清时，agent 给出几个选项。你选一个，或者自己写。',
  restartOn: ['question', 'recommend', 'allowCustom'],
  controls: {
    question: { type: 'text', label: '问题', default: '完成的事项，怎么显示？' },
    recommend: { type: 'boolean', label: '先选好建议的答案', default: true },
    allowCustom: { type: 'boolean', label: '可以自己写', default: true },
    undoSeconds: { type: 'number', label: '撤销时间（秒）', default: 5, min: 0, max: 15 },
  },
  render: ({ recommend, ...v }) => <QuestionBlock {...v} className="max-w-[480px]" context="需求里只写了“接班人可以标记完成”。" options={options} defaultValue={recommend ? 'dim' : undefined} onCommit={() => wait(600)} />,
  code: ({ question, recommend, allowCustom, undoSeconds }) => `import { QuestionBlock, type QuestionAnswer, type QuestionOption } from '@/components/fastui/question-block'

const options: QuestionOption[] = ${JSON.stringify(options, null, 2).replace(/"(\w+)":/g, '$1:')}

// 选了选项时有 value，自己写的只有 text。
async function sendAnswer(answer: QuestionAnswer) {
  const response = await fetch('/api/questions/q-7/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answer),
    keepalive: true,
  })
  if (!response.ok) throw new Error('网络不太稳，请再试一次')
}

export function Example() {
  return (
    <QuestionBlock${attrs({ question, defaultValue: recommend ? 'dim' : undefined }, {}, 4).trimEnd()}
      context="需求里只写了“接班人可以标记完成”。"
      options={options}${allowCustom ? '' : '\n      allowCustom={false}'}${undoSeconds === 5 ? '' : `\n      undoSeconds={${undoSeconds}}`}
      onCommit={sendAnswer}
    />
  )
}`,
  thumb: () => <QuestionBlock className="text-left" question="完成的事项，怎么显示？" options={options.slice(0, 1).map(({ value, label }) => ({ value, label }))} defaultValue="dim" allowCustom={false} onCommit={() => {}} />,
  examples: [
    {
      title: '只让人写',
      note: '没有合适的选项时，不给选项，只留输入框。',
      render: () => <QuestionBlock className="max-w-[440px]" question="交班便签要显示几天内的？" options={[]} customPlaceholder="比如：最近 7 天" onCommit={() => wait(600)} />,
      code: `import { QuestionBlock, type QuestionAnswer } from '@/components/fastui/question-block'

function sendAnswer(answer: QuestionAnswer) {
  return fetch('/api/questions/q-8/answer', { method: 'POST', body: answer.text })
}

export function Example() {
  return (
    <QuestionBlock
      question="交班便签要显示几天内的？"
      options={[]}
      customPlaceholder="比如：最近 7 天"
      onCommit={sendAnswer}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'QuestionBlock', props: [
      { name: 'question', type: 'string', description: '要问的话，一次只问一件事。' },
      { name: 'options', type: 'readonly QuestionOption[]', description: '选项，包含 value、label 和可选的 description。' },
      { name: 'onCommit', type: '(answer: QuestionAnswer) => void | Promise<unknown>', description: '撤销时间过了才执行。自己写的答案只有 text，没有 value。' },
      { name: 'context', type: 'ReactNode', description: '为什么要问。' },
      { name: 'defaultValue', type: 'string', description: '先选好哪一个。只在 agent 真有建议时用。' },
      { name: 'allowCustom', type: 'boolean', default: 'true', description: '是否可以自己写。' },
      { name: 'customPlaceholder', type: 'string', default: "'都不合适，自己写'", description: '输入框里的提示。' },
      { name: 'submitLabel', type: 'string', default: "'就这样定'", description: '提交按钮的字。' },
      { name: 'undoSeconds', type: 'number', default: '5', description: '能撤销多久。0 表示马上提交。' },
    ] },
  ],
  whenToUse: ['需求有几种合理做法，agent 不该自己猜', '答案会影响接下来怎么做'],
  whenNot: ['只有同意和拒绝，用 DecisionCard', '要连续填很多内容，用表单'],
  keyboard: [{ keys: '↑ / ↓', action: '换选项' }, { keys: 'Tab', action: '从单选组进入自填框，再到提交。只移动焦点时保留原答案。' }, { keys: 'Enter', action: '在选项上直接提交。输入框里是换行' }],
  forAgents: ['一个 QuestionBlock 只问一个问题', '选项给 2 到 4 个，写清各自的结果', '用 answer.value 判断选了哪项，没有 value 就把 answer.text 当成用户原话', '没有把握时不要传 defaultValue', '换成另一个问题时用 key={id}'],
})
