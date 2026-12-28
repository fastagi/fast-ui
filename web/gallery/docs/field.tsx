import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Field, Input } from '@/components/fastui/field'
import { Select } from '@/components/fastui/select'
import { attrs, defineDoc } from '../doc'

function BranchDemo({ label, hint, error, required, disabled }: { label: string; hint: string; error: string; required: boolean; disabled: boolean }) {
  const [branch, setBranch] = useState('feat/新功能')
  const bad = /[^\w./-]/.test(branch)
  return <Field label={label} hint={hint} required={required} error={bad && error} className="max-w-[360px]"><Input value={branch} disabled={disabled} onChange={(e) => setBranch(e.target.value)} /></Field>
}
function FixDemo() {
  const [branch, setBranch] = useState('feat/新功能')
  return (
    <Field label="分支" className="max-w-[360px]" error={/[^\w./-]/.test(branch) && <>分支名不能有中文。<button type="button" className="cursor-pointer underline underline-offset-2" onClick={() => setBranch('feat/reload')}>改成 feat/reload</button></>}>
      <Input value={branch} onChange={(e) => setBranch(e.target.value)} />
    </Field>
  )
}
function FormDemo() {
  const [saved, setSaved] = useState('')
  return (
    <form className="flex w-full max-w-[360px] flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setSaved(String(new FormData(e.currentTarget).get('name'))) }}>
      <Field label="项目名称" required><Input name="name" defaultValue="交班便签" /></Field>
      <Field label="合并前" hint="之后可以在设置里改。"><Select name="merge" defaultValue="ask" options={[{ value: 'ask', label: '每次都问我', description: '最稳妥' }, { value: 'risky', label: '只问高风险的', description: '安装依赖、合并' }]} /></Field>
      <div className="flex items-center gap-3"><Button type="submit">创建项目</Button><span role="status" className="text-[13px]">{saved && `已创建“${saved}”`}</span></div>
    </form>
  )
}

export default defineDoc({
  slug: 'field',
  source: 'field',
  summary: '填错了，就在框下面告诉人怎么改。',
  restartOn: [],
  controls: {
    label: { type: 'text', label: '标签', default: '分支' },
    hint: { type: 'text', label: '提示', default: '用英文和斜杠，例如 feat/reload。' },
    error: { type: 'text', label: '错误', default: '分支名不能有中文，试试 feat/reload' },
    required: { type: 'boolean', label: '必填', default: false },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: (v) => <BranchDemo {...v} />,
  code: ({ label, hint, error, required, disabled }) => `import { useState } from 'react'
import { Field, Input } from '@/components/fastui/field'

const isValidBranch = (name: string) => /^[\\w./-]*$/.test(name)

export function BranchField() {
  const [branch, setBranch] = useState('feat/新功能')
  return (
    <Field
     ${attrs({ label }) || ' label=""'}${hint ? `\n     ${attrs({ hint })}` : ''}${required ? '\n      required' : ''}
      error={isValidBranch(branch) ? undefined : ${JSON.stringify(error)}}
    >
      <Input value={branch}${disabled ? ' disabled' : ''} onChange={(event) => setBranch(event.target.value)} />
    </Field>
  )
}`.replace(/\n {5}\n/g, '\n'),
  examples: [
    { title: '帮人改好', note: '能猜到对的写法时，给一个按钮直接改。', render: () => <FixDemo />, code: `import { useState } from 'react'
import { Field, Input } from '@/components/fastui/field'

export function BranchField() {
  const [branch, setBranch] = useState('feat/新功能')
  const invalid = /[^\\w./-]/.test(branch)
  const useSuggestion = () => setBranch('feat/reload')

  return (
    <Field
      label="分支"
      error={
        invalid && (
          <>
            分支名不能有中文。
            <button type="button" className="underline underline-offset-2" onClick={useSuggestion}>改成 feat/reload</button>
          </>
        )
      }
    >
      <Input value={branch} onChange={(event) => setBranch(event.target.value)} />
    </Field>
  )
}` },
    { title: '和 Select 一起组成表单', render: () => <FormDemo />, code: `import type { FormEvent } from 'react'
import { Button } from '@/components/fastui/button'
import { Field, Input } from '@/components/fastui/field'
import { Select } from '@/components/fastui/select'

const mergeRules = [
  { value: 'ask', label: '每次都问我', description: '最稳妥' },
  { value: 'risky', label: '只问高风险的', description: '安装依赖、合并' },
]

export function NewProject({ onCreate }: { onCreate: (data: FormData) => void }) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onCreate(new FormData(event.currentTarget))
  }
  return (
    <form className="flex max-w-[360px] flex-col gap-4" onSubmit={submit}>
      <Field label="项目名称" required>
        <Input name="name" defaultValue="交班便签" />
      </Field>
      <Field label="合并前" hint="之后可以在设置里改。">
        <Select name="merge" defaultValue="ask" options={mergeRules} />
      </Field>
      <Button type="submit">创建项目</Button>
    </form>
  )
}` },
  ],
  api: [
    { component: 'Field', props: [
      { name: 'label', type: 'ReactNode', description: '必填。点它会把光标放进框里。' },
      { name: 'hint', type: 'ReactNode', description: '框下面的说明，出错时也留着。' },
      { name: 'error', type: 'ReactNode', description: '出错时才传。写怎么改，不只写哪里错。' },
      { name: 'required', type: 'boolean', default: 'false', description: '标签后面写“必填”，并传给里面的控件。' },
      { name: 'requiredLabel', type: 'string', default: "'必填'", description: '换掉“必填”两个字。' },
      { name: 'children', type: 'ReactElement', description: '一个控件：Input、Select，或者能接收 id 和 aria 属性的元素。' },
    ] },
    { component: 'Input', props: [{ name: '...props', type: "ComponentProps<'input'>", description: '和原生 input 一样。放在 Field 里不用自己写 id。' }] },
    { component: 'Textarea', props: [{ name: '...props', type: "ComponentProps<'textarea'>", description: '多行文字用它，和原生 textarea 一样，会跟着内容变高。同样可以放在 Field 里。' }] },
  ],
  whenToUse: ['任何要人填一行字或选一个值的地方'],
  whenNot: ['给员工派活的大输入框，用 Composer', '只有占位文字没有标签，开始打字就不知道要填什么了'],
  keyboard: [{ keys: 'Tab', action: '进入输入框，读屏会念出标签、错误和提示' }],
  forAgents: ['一个 Field 里只放一个控件', 'error 要写出正确写法，例如“分支名不能有中文，试试 feat/reload”', '没有错误时不要传 error', '不要用 placeholder 代替 label', '不用自己写 id、htmlFor、aria-describedby、aria-invalid'],
})
